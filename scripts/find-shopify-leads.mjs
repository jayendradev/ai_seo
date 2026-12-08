#!/usr/bin/env node
/**
 * Shopify lead finder bot
 *
 * Google/DDG block datacenter scrapers, so this bot supports:
 *  1) Paste URLs from Google (most reliable, free)
 *  2) Optional Brave Search API  (BRAVE_API_KEY)
 *  3) Optional SerpAPI Google     (SERPAPI_KEY)
 * Then it checks each site for Shopify + PayPal and extracts emails.
 *
 * Usage:
 *   npm run leads:find
 *   npm run leads:find -- --limit 20
 *   npm run leads:find -- --urls-file ./my-google-links.txt
 *   BRAVE_API_KEY=xxx npm run leads:find -- --search
 *   SERPAPI_KEY=xxx npm run leads:find -- --search
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";

const args = process.argv.slice(2);
function flag(name, fallback = null) {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  return args[i + 1] ?? true;
}
function hasFlag(name) {
  return args.includes(`--${name}`);
}

const LIMIT = Number(flag("limit", "20")) || 20;
const URLS_FILE = flag("urls-file", null);
const WANT_SEARCH = hasFlag("search");
const OUT_DIR = path.resolve("tmp");
const OUT_JSON = path.join(OUT_DIR, "shopify-leads.json");
const OUT_CSV = path.join(OUT_DIR, "shopify-leads.csv");

const SEARCH_QUERIES = [
  '"powered by Shopify" PayPal',
  '"powered by Shopify" PayPal India',
  '"Accept PayPal" "powered by Shopify"',
  "site:myshopify.com PayPal",
];

const SEED_URLS = [
  "https://budsoftaste.com",
  "https://veltostore.com",
  "https://mmtoyworld.com",
  "https://store.starruby.in",
  "https://trendzjewellery.in",
  "https://insideast.myshopify.com",
  "https://webster-wigs.myshopify.com",
  "https://gioco-libero-2.myshopify.com",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function normalizeUrl(raw) {
  try {
    let s = String(raw || "").trim();
    if (!s) return null;
    // Google redirect wrappers
    const m = s.match(/[?&](?:q|url|uddg)=([^&]+)/i);
    if (m) {
      try {
        s = decodeURIComponent(m[1]);
      } catch {
        // keep s
      }
    }
    if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
    const u = new URL(s);
    const host = u.hostname.toLowerCase();
    const blocked =
      host.includes("google.") ||
      host.includes("duckduckgo.") ||
      host.includes("bing.") ||
      host.includes("youtube.") ||
      host.includes("facebook.") ||
      host.includes("instagram.") ||
      host.includes("linkedin.") ||
      host.includes("wikipedia.") ||
      host.includes("reddit.") ||
      ((host === "shopify.com" || host.endsWith(".shopify.com")) &&
        !host.endsWith(".myshopify.com"));
    if (blocked) return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

function extractUrlsFromText(text) {
  const found = new Set();
  const re = /https?:\/\/[^\s<>"')\]]+/gi;
  for (const m of text.matchAll(re)) {
    const n = normalizeUrl(m[0].replace(/[.,;]+$/, ""));
    if (n) found.add(n);
  }
  // bare domains
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const n = normalizeUrl(t);
    if (n) found.add(n);
  }
  return [...found];
}

async function searchBrave(query) {
  const key = process.env.BRAVE_API_KEY?.trim();
  if (!key) return [];
  const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=20`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": key,
    },
  });
  if (!res.ok) throw new Error(`Brave API ${res.status}`);
  const data = await res.json();
  const results = data?.web?.results || [];
  return results.map((r) => normalizeUrl(r.url)).filter(Boolean);
}

async function searchSerpApi(query) {
  const key = process.env.SERPAPI_KEY?.trim();
  if (!key) return [];
  const url = `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(query)}&num=20&api_key=${encodeURIComponent(key)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`SerpAPI ${res.status}`);
  const data = await res.json();
  const results = data?.organic_results || [];
  return results.map((r) => normalizeUrl(r.link)).filter(Boolean);
}

async function collectFromApis() {
  const urls = new Map();
  const hasBrave = Boolean(process.env.BRAVE_API_KEY?.trim());
  const hasSerp = Boolean(process.env.SERPAPI_KEY?.trim());
  if (!hasBrave && !hasSerp) {
    console.log(
      "No BRAVE_API_KEY / SERPAPI_KEY set — skipping API search.\n" +
        "Get a free Brave key: https://brave.com/search/api/\n",
    );
    return urls;
  }
  for (const q of SEARCH_QUERIES) {
    console.log(`API search: ${q}`);
    try {
      const found = hasBrave ? await searchBrave(q) : await searchSerpApi(q);
      for (const u of found) urls.set(originOf(u), u);
      console.log(`  → ${found.length} links (unique sites: ${urls.size})`);
    } catch (e) {
      console.log(`  → failed: ${e instanceof Error ? e.message : e}`);
    }
    await sleep(400);
  }
  return urls;
}

async function promptPasteUrls() {
  console.log(`
============================================================
PASTE Google result links (one per line).
How to get them:
  1. Google:  "powered by Shopify" PayPal
  2. Open results, copy website addresses
  3. Paste here, then press Enter on an empty line
============================================================
`);
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const lines = [];
  for await (const line of rl) {
    if (!line.trim()) break;
    lines.push(line);
  }
  rl.close();
  return extractUrlsFromText(lines.join("\n"));
}

async function inspectStore(url) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; SEOiLeadFinder/1.1; +https://jayendra.online)",
        accept: "text/html",
      },
    });
    const finalUrl = res.url || url;
    const html = (await res.text()).slice(0, 450_000);
    const lower = html.toLowerCase();

    const isShopify =
      lower.includes("cdn.shopify.com") ||
      lower.includes("shopify.theme") ||
      lower.includes("powered by shopify") ||
      lower.includes("myshopify.com") ||
      /Shopify\.shop\s*=/.test(html);

    const hasPayPal = lower.includes("paypal");

    const emails = [
      ...new Set(
        (html.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [])
          .map((e) => e.toLowerCase())
          .filter(
            (e) =>
              !e.endsWith(".png") &&
              !e.endsWith(".jpg") &&
              !e.includes("example.com") &&
              !e.includes("sentry.io") &&
              !e.includes("schema.org") &&
              !e.includes("wixpress.com"),
          ),
      ),
    ].slice(0, 5);

    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch?.[1]?.replace(/\s+/g, " ").trim() || "";

    return {
      url: finalUrl,
      origin: originOf(finalUrl),
      title,
      isShopify,
      hasPayPal,
      emails,
      ok: res.ok,
    };
  } catch (error) {
    return {
      url,
      origin: originOf(url),
      title: "",
      isShopify: false,
      hasPayPal: false,
      emails: [],
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(t);
  }
}

function toCsv(rows) {
  const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const header = ["origin", "url", "title", "isShopify", "hasPayPal", "emails"];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        esc(r.origin),
        esc(r.url),
        esc(r.title),
        esc(r.isShopify),
        esc(r.hasPayPal),
        esc((r.emails || []).join("; ")),
      ].join(","),
    );
  }
  return lines.join("\n");
}

async function main() {
  console.log("SEOi Shopify lead finder\n");

  const candidates = new Map(); // origin -> url

  // 1) URLs file
  if (URLS_FILE) {
    const text = readFileSync(String(URLS_FILE), "utf8");
    for (const u of extractUrlsFromText(text)) {
      candidates.set(originOf(u), u);
    }
    console.log(`Loaded ${candidates.size} URLs from ${URLS_FILE}`);
  }

  // 2) Optional API search
  if (WANT_SEARCH || process.env.BRAVE_API_KEY || process.env.SERPAPI_KEY) {
    const apiUrls = await collectFromApis();
    for (const [origin, u] of apiUrls) candidates.set(origin, u);
  }

  // 3) Interactive paste if still empty / always allow more
  if (candidates.size < 5 && process.stdin.isTTY) {
    const pasted = await promptPasteUrls();
    for (const u of pasted) candidates.set(originOf(u), u);
    console.log(`Paste added → ${candidates.size} unique sites`);
  }

  // 4) Seeds so first run is never empty
  if (candidates.size === 0) {
    console.log("No URLs yet — using seed list to verify Shopify detection.\n");
    for (const u of SEED_URLS) candidates.set(originOf(u), u);
  }

  const toCheck = [...candidates.entries()].slice(0, Math.max(LIMIT * 3, 30));
  console.log(`\nChecking ${toCheck.length} sites (need ${LIMIT} Shopify leads)…\n`);

  const leads = [];
  for (const [origin, url] of toCheck) {
    if (leads.length >= LIMIT) break;
    process.stdout.write(`Check ${origin} … `);
    const info = await inspectStore(url);
    if (info.isShopify) {
      leads.push(info);
      console.log(
        `SHOPIFY${info.hasPayPal ? " + PayPal" : ""} ${info.emails[0] || ""}`,
      );
    } else {
      console.log(info.error ? `skip (${info.error})` : "not Shopify");
    }
    await sleep(700);
  }

  leads.sort((a, b) => Number(b.hasPayPal) - Number(a.hasPayPal));

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_JSON, JSON.stringify(leads, null, 2));
  writeFileSync(OUT_CSV, toCsv(leads));

  // Also write outreach draft file
  const drafts = leads
    .map((l, i) => {
      const email = l.emails[0] || "(find contact on site)";
      return `### ${i + 1}. ${l.origin}
To: ${email}
Subject: Quick question about PayPal tracking on your Shopify store

Hi,

I came across your Shopify store${l.hasPayPal ? " and noticed PayPal" : ""}.

Do you currently update PayPal tracking manually after fulfilling orders in Shopify?

I built a free Shopify tool (PaySync) that automatically syncs Shopify fulfillment tracking to PayPal.

Demo: https://seoi.in/shopify-paypal-tracking
Install: https://apps.shopify.com/ai-product-descriptions-seo
(or search jayendra.online in the App Store)

I also build custom Shopify apps if you need other automations.

Best regards,
Jayendra
https://jayendra.online
`;
    })
    .join("\n---\n\n");
  const OUT_DRAFTS = path.join(OUT_DIR, "outreach-drafts.md");
  writeFileSync(OUT_DRAFTS, drafts);

  console.log(`\nSaved ${leads.length} leads:`);
  console.log(`  ${OUT_CSV}`);
  console.log(`  ${OUT_JSON}`);
  console.log(`  ${OUT_DRAFTS}`);
  console.log("\nResults:");
  for (const [i, lead] of leads.entries()) {
    console.log(
      `${i + 1}. ${lead.origin}${lead.hasPayPal ? " [PayPal]" : ""} ${lead.emails[0] || ""}`,
    );
  }

  if (!existsSync(String(URLS_FILE || "")) && !WANT_SEARCH) {
    console.log(`
Next time (recommended free flow):
  1. Google: "powered by Shopify" PayPal
  2. Copy ~20 website URLs into a file urls.txt
  3. npm run leads:find -- --urls-file urls.txt --limit 20
`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
