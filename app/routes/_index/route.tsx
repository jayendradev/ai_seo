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
        <h2>Built by jayendra.online — get free credits</h2>
        <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
          Need help, a walkthrough, or extra AI credits for a{" "}
          <strong>real live Shopify store</strong>? Contact the developer
          directly. Free-plan installs are available to everyone; bonus credits
          are for genuine merchant stores (not throwaway test shops).
        </p>
        <ul className="mkt-steps" style={{ listStyle: "disc" }}>
          <li>
            Visit{" "}
            <a
              href="https://jayendra.online/"
              target="_blank"
              rel="noreferrer"
            >
              jayendra.online
            </a>{" "}
            to contact the developer
          </li>
          <li>
            Share your <code>.myshopify.com</code> domain and what you need
            (SEO credits, PaySync help, or onboarding)
          </li>
          <li>
            Eligible real store owners can receive{" "}
            <strong>free bonus AI credits</strong> after a short verification
          </li>
        </ul>
        <div className="mkt-actions" style={{ marginTop: "1rem" }}>
          <a
            className="mkt-btn mkt-btn-shopify"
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
          App Store listing developer:{" "}
          <strong>jayendra.online</strong> — search that name to find{" "}
          <strong>AI SEO &amp; PaySync</strong>.
        </p>
      </section>
    </MarketingShell>
  );
}
