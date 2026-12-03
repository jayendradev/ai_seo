import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { MarketingShell } from "../../marketing/MarketingShell";
import {
  HERO_BANNER_PATH,
  marketingMeta,
} from "../../marketing/shopify-public";
import { loadMarketingInstall } from "../../marketing/shopify-public.server";

export const meta: MetaFunction = () =>
  marketingMeta({
    title: "SEOi – Shopify SEO App & PayPal Sync | AI Product Optimization",
    description:
      "Optimize Shopify product SEO with AI and simplify PayPal payment synchronization with Shopify orders. Manage SEO and PaySync in one app.",
    path: "/",
    image: HERO_BANNER_PATH,
  });

export const loader = async ({ request }: LoaderFunctionArgs) =>
  loadMarketingInstall(request);

export default function Home() {
  const { showForm, lastShop, appStoreUrl, origin } =
    useLoaderData<typeof loader>();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SEOi",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Shopify",
    url: origin,
    image: `${origin}${HERO_BANNER_PATH}`,
    description:
      "Optimize Shopify product SEO with AI and sync PayPal tracking with Shopify orders in one app.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free plan available",
    },
  };

  return (
    <MarketingShell
      path="/"
      showForm={showForm}
      lastShop={lastShop}
      appStoreUrl={appStoreUrl}
      homeLayout
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Draft composition: banner is the designed landing visual */}
      <header className="mkt-draft">
        <h1 className="mkt-sr-only">
          All-in-One Shopify App for Product SEO &amp; PayPal Sync
        </h1>
        <figure className="mkt-draft-visual">
          <img
            src={HERO_BANNER_PATH}
            width={1600}
            height={900}
            alt="SEOi Shopify app dashboard showing AI product SEO optimization and PayPal order synchronization."
            decoding="async"
            fetchPriority="high"
          />
        </figure>
        <div className="mkt-draft-cta">
          <a className="mkt-btn mkt-btn-shopify" href={appStoreUrl}>
            Install on Shopify → Free plan
          </a>
          <p className="mkt-fine">
            Free plan available · Quick setup · No coding ·{" "}
            <a href="/shopify-seo">See how it works</a>
            {" · "}
            <a href="https://support.seoi.in/faq">Read documentation</a>
          </p>
        </div>
      </header>

      <section className="mkt-panel mkt-find-install" id="find-install">
        <p className="mkt-note">Shopify App Store</p>
        <h2>How to find &amp; install AI SEO &amp; PaySync</h2>
        <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
          Searching only “SEO” shows thousands of apps. Use the developer name
          or the direct link below — then click <strong>Install</strong> and
          choose the <strong>Free</strong> plan.
        </p>

        <ol className="mkt-steps">
          <li>
            <strong>Easiest:</strong> open the App Store page directly →{" "}
            <a href={appStoreUrl} target="_blank" rel="noreferrer">
              apps.shopify.com/ai-product-descriptions-seo
            </a>
          </li>
          <li>
            <strong>Or search in the App Store:</strong> type{" "}
            <code>jayendra.online</code> — our app{" "}
            <strong>AI SEO &amp; PaySync</strong> appears at the top.
          </li>
          <li>
            Click <strong>Install</strong> → start on the{" "}
            <strong>Free</strong> plan (no coding required).
          </li>
        </ol>

        <div className="mkt-actions" style={{ marginTop: "1rem" }}>
          <a
            className="mkt-btn mkt-btn-shopify"
            href={appStoreUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open App Store listing →
          </a>
          <a className="mkt-btn mkt-btn-secondary" href="#open-app">
            Already installed? Open app
          </a>
        </div>
        <p className="mkt-hint" style={{ marginTop: "0.85rem" }}>
          Tip: avoid searching only “SEOi” or “SEO” — Shopify returns thousands
          of unrelated SEO apps.
        </p>
      </section>

      <section className="mkt-panel mkt-developer" id="developer">
        <p className="mkt-note">Developer &amp; support</p>
        <h2>Built by jayendra.online — install, review &amp; get free credits</h2>
        <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
          Real store owners: install <strong>AI SEO &amp; PaySync</strong>, try
          it on your live shop, leave an <strong>honest App Store review</strong>{" "}
          if it helped, then contact the developer for{" "}
          <strong>free bonus AI credits</strong>. Credits are for genuine
          merchant stores after a short check — not for throwaway test shops.
        </p>
        <ol className="mkt-steps">
          <li>
            <strong>Install</strong> from the{" "}
            <a href={appStoreUrl} target="_blank" rel="noreferrer">
              Shopify App Store
            </a>{" "}
            (Free plan) — or search <code>jayendra.online</code>
          </li>
          <li>
            <strong>Use it</strong> on your real store (SEO, ALT text, or
            PaySync)
          </li>
          <li>
            <strong>Review</strong> the app honestly on the App Store if you’re
            happy with the results
          </li>
          <li>
            <strong>Contact</strong>{" "}
            <a
              href="https://jayendra.online/"
              target="_blank"
              rel="noreferrer"
            >
              jayendra.online
            </a>{" "}
            with your <code>.myshopify.com</code> domain to claim free credits
          </li>
        </ol>
        <div className="mkt-actions" style={{ marginTop: "1rem" }}>
          <a
            className="mkt-btn mkt-btn-shopify"
            href={appStoreUrl}
            target="_blank"
            rel="noreferrer"
          >
            Install free →
          </a>
          <a
            className="mkt-btn mkt-btn-secondary"
            href="https://jayendra.online/"
            target="_blank"
            rel="noreferrer"
          >
            Contact developer →
          </a>
          <a
            className="mkt-btn mkt-btn-secondary"
            href="https://support.seoi.in/support"
            target="_blank"
            rel="noreferrer"
          >
            Open support
          </a>
        </div>
        <p className="mkt-hint" style={{ marginTop: "0.85rem" }}>
          Reviews should always be honest and optional. Free credits are offered
          to verified real store owners who install and use the app — not as
          payment for a rating.
        </p>
      </section>
    </MarketingShell>
  );
}
