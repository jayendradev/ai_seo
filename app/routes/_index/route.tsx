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
  const { showForm, lastShop, showPaySync, appStoreUrl, origin } =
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
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="mkt-hero">
        <p className="mkt-kicker">SEOi for Shopify</p>
        <h1>All-in-One Shopify App for Product SEO &amp; PayPal Sync</h1>
        <p className="mkt-lead">
          Optimize your products with AI and keep PayPal payments in sync with
          Shopify orders — without editing products one by one.
        </p>
        <div className="mkt-actions">
          <a className="mkt-btn mkt-btn-primary" href={appStoreUrl}>
            Install SEOi – Start Free
          </a>
          <a className="mkt-btn mkt-btn-secondary" href="#how-it-works">
            See how it works
          </a>
          <a className="mkt-btn mkt-btn-secondary" href="#pricing">
            View pricing
          </a>
        </div>
        <p className="mkt-fine">
          Free plan available · Quick setup · No coding ·{" "}
          <a href={appStoreUrl}>apps.shopify.com</a>
        </p>
        <figure className="mkt-hero-visual">
          <img
            src={HERO_BANNER_PATH}
            width={1600}
            height={900}
            alt="SEOi Shopify app dashboard showing AI product SEO optimization and PayPal order synchronization."
            decoding="async"
            fetchPriority="high"
          />
        </figure>
      </header>

      <ul className="mkt-checklist" aria-label="What SEOi includes">
        <li>AI Product SEO (titles, descriptions &amp; meta)</li>
        <li>Bulk image ALT text for better SEO</li>
        <li>AI product image generation</li>
        <li>PayPal sync with Shopify orders</li>
        <li>Automatic order &amp; payment tracking updates</li>
      </ul>

      <section className="mkt-split" id="how-it-works">
        <div className="mkt-split-col">
          <p className="mkt-note">AI SEO</p>
          <h2>Improve your Shopify product SEO with AI</h2>
          <p>
            Optimize product titles, descriptions, and image ALT text. Improve
            product content in bulk instead of editing products one by one.
          </p>
          <ul>
            <li>
              <a href="/shopify-seo">AI SEO titles &amp; descriptions</a>
            </li>
            <li>Bulk ALT text for missing image SEO</li>
            <li>AI product images on Pro plans</li>
            <li>IndexNow URL submission tools</li>
          </ul>
          <a className="mkt-text-link" href="/shopify-seo">
            Explore product SEO →
          </a>
        </div>
        {showPaySync ? (
          <div className="mkt-split-col">
            <p className="mkt-note">PaySync</p>
            <h2>Sync PayPal tracking with Shopify orders</h2>
            <p>
              After you fulfill in Shopify, PaySync can send tracking numbers to
              PayPal so payments and orders stay aligned. It does not process
              payments.
            </p>
            <ul>
              <li>Connect PayPal once</li>
              <li>Map Shopify fulfillments to PayPal</li>
              <li>Keep tracking and order status in sync</li>
            </ul>
            <a className="mkt-text-link" href="/shopify-paypal-tracking">
              Explore PaySync →
            </a>
          </div>
        ) : (
          <div className="mkt-split-col">
            <p className="mkt-note">Image SEO</p>
            <h2>Bulk ALT text &amp; AI images</h2>
            <p>
              Scan missing ALT text, generate suggestions, and apply updates from
              one dashboard — built for catalogs that grow past a few dozen SKUs.
            </p>
            <a className="mkt-text-link" href="/shopify-seo">
              Explore image SEO →
            </a>
          </div>
        )}
      </section>

      <section className="mkt-panel" id="pricing">
        <p className="mkt-note">Pricing</p>
        <h2>Free plan available</h2>
        <p className="mkt-lead" style={{ marginBottom: "0.75rem" }}>
          Start with a free quota for AI SEO and image tools. Upgrade when you
          need higher limits, AI product images, or the full SEO suite.
        </p>
        <div className="mkt-actions">
          <a className="mkt-btn mkt-btn-primary" href={appStoreUrl}>
            Install SEOi – Start Free
          </a>
          <a className="mkt-btn mkt-btn-secondary" href="#open-app">
            Already installed? Open app
          </a>
        </div>
      </section>

      <section className="mkt-panel">
        <p className="mkt-note">Guides</p>
        <h2>Practical Shopify SEO &amp; PaySync help</h2>
        <p className="mkt-lead" style={{ marginBottom: "0.75rem" }}>
          Problem-focused guides (with demos as we publish them on the support
          site):
        </p>
        <ul className="mkt-guide-list">
          <li>
            <a href="https://support.seoi.in/faq">
              How to optimize Shopify product SEO titles with SEOi
            </a>
          </li>
          <li>
            <a href="https://support.seoi.in/faq">
              How to bulk fix missing image ALT text
            </a>
          </li>
          <li>
            <a href="https://support.seoi.in/faq">
              How to generate AI product images
            </a>
          </li>
          <li>
            <a href="https://support.seoi.in/faq">
              How to use IndexNow and submit product URLs
            </a>
          </li>
          <li>
            <a href="https://support.seoi.in/faq">
              How to synchronize PayPal tracking with Shopify orders
            </a>
          </li>
        </ul>
      </section>
    </MarketingShell>
  );
}
