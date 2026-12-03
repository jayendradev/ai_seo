import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { MarketingShell } from "../../marketing/MarketingShell";
import {
  HERO_BANNER_PATH,
  marketingMeta,
} from "../../marketing/shopify-public";
import { loadMarketingInstall } from "../../marketing/shopify-public.server";

const HOME_TITLE =
  "Shopify SEO App & PayPal Sync | SEOi – AI Product Optimization";
const HOME_DESCRIPTION =
  "SEOi is a Shopify SEO app for AI product titles, descriptions, and ALT text, plus PayPal tracking sync with Shopify orders. Free plan available.";
const HOME_IMAGE_ALT =
  "SEOi Shopify app dashboard showing AI product SEO optimization and PayPal order synchronization.";

export const meta: MetaFunction = () =>
  marketingMeta({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    image: HERO_BANNER_PATH,
    imageAlt: HOME_IMAGE_ALT,
  });

export const loader = async ({ request }: LoaderFunctionArgs) =>
  loadMarketingInstall(request);

export default function Home() {
  const { showForm, lastShop, appStoreUrl, origin, showPaySync } =
    useLoaderData<typeof loader>();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "SEOi",
        legalName: "jayendra.online",
        url: origin,
        logo: `${origin}${HERO_BANNER_PATH}`,
        description:
          "SEOi is a Shopify software brand for AI product SEO and PayPal order tracking sync.",
        sameAs: ["https://jayendra.online/", appStoreUrl],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          url: "https://support.seoi.in/support",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: origin,
        name: "SEOi",
        description: HOME_DESCRIPTION,
        publisher: { "@id": `${origin}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "WebPage",
        "@id": `${origin}/#webpage`,
        url: origin,
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        isPartOf: { "@id": `${origin}/#website` },
        about: { "@id": `${origin}/#app` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${origin}${HERO_BANNER_PATH}`,
          description: HOME_IMAGE_ALT,
        },
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${origin}/#app`,
        name: "AI SEO & PaySync",
        alternateName: ["SEOi", "SEOi AI SEO & PaySync", "Shopify SEO App"],
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "Shopify SEO App",
        operatingSystem: "Web, Shopify",
        url: origin,
        image: `${origin}${HERO_BANNER_PATH}`,
        description: HOME_DESCRIPTION,
        downloadUrl: appStoreUrl,
        installUrl: appStoreUrl,
        author: { "@id": `${origin}/#organization` },
        publisher: { "@id": `${origin}/#organization` },
        sameAs: [appStoreUrl, "https://jayendra.online/"],
        featureList: [
          "AI product titles and descriptions",
          "Bulk image ALT text optimization",
          "AI product image generation",
          "IndexNow and SEO suite tools",
          "PayPal tracking sync with Shopify orders",
        ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          category: "Free plan available",
          description: "Free plan available; paid plans unlock higher limits",
          url: appStoreUrl,
          availability: "https://schema.org/InStock",
        },
      },
    ],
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
        <figure className="mkt-draft-visual">
          <img
            src={HERO_BANNER_PATH}
            width={1600}
            height={900}
            alt={HOME_IMAGE_ALT}
            decoding="async"
            fetchPriority="high"
          />
        </figure>
        <div className="mkt-draft-cta">
          <h1 className="mkt-home-h1">
            All-in-One Shopify App for{" "}
            <span className="mkt-accent-seo">Product SEO</span> &amp;{" "}
            <span className="mkt-accent-paypal">PayPal Sync</span>
          </h1>
          <p className="mkt-lead mkt-home-lead">
            AI product titles, descriptions, and image ALT text—plus PayPal
            tracking sync with Shopify orders. One install. Free plan available.
          </p>
          <a className="mkt-btn mkt-btn-shopify" href={appStoreUrl}>
            Install on Shopify → Free plan
          </a>
          <p className="mkt-fine">
            Free plan available · Quick setup · No coding
          </p>
        </div>
      </header>

      <section className="mkt-panel mkt-explore" id="explore">
        <p className="mkt-note">Explore SEOi</p>
        <h2>Shopify SEO app pages &amp; PayPal integration</h2>
        <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
          Technical SEO tags are only the foundation. Use these pages for clear
          search intent, then install from the App Store.
        </p>
        <ul className="mkt-internal-links">
          <li>
            <a href="/shopify-seo">Shopify SEO app</a> — AI titles, descriptions,
            and bulk image ALT text
          </li>
          {showPaySync ? (
            <li>
              <a href="/shopify-paypal-tracking">
                PayPal Shopify integration
              </a>{" "}
              — sync fulfillment tracking to PayPal with PaySync
            </li>
          ) : null}
          <li>
            <a href="https://jayendra.online/" target="_blank" rel="noreferrer">
              About SEOi / developer
            </a>{" "}
            — brand &amp; contact at jayendra.online
          </li>
          <li>
            <a
              href="https://support.seoi.in/support"
              target="_blank"
              rel="noreferrer"
            >
              SEOi contact &amp; support
            </a>{" "}
            — help for merchants
          </li>
        </ul>
      </section>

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
