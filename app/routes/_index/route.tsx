import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { MarketingShell } from "../../marketing/MarketingShell";
import {
  GROWTH_DASHBOARD_PATH,
  marketingMeta,
} from "../../marketing/shopify-public";
import { loadMarketingInstall } from "../../marketing/shopify-public.server";

const HOME_TITLE =
  "SEOi — AI Product SEO, Images & PaySync for Shopify";
const HOME_DESCRIPTION =
  "Improve Shopify SEO with AI descriptions, ALT text & SEO scans. PaySync syncs PayPal & Razorpay tracking after fulfillment. Free plan.";
const HOME_IMAGE_ALT =
  "SEOi all-in-one Shopify app for AI SEO, AI images, and PayPal tracking sync";

export const meta: MetaFunction = () =>
  marketingMeta({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    image: GROWTH_DASHBOARD_PATH,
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
        logo: `${origin}${GROWTH_DASHBOARD_PATH}`,
        description:
          "SEOi is a Shopify software brand for AI product SEO, AI images, and PayPal tracking sync.",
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
          url: `${origin}${GROWTH_DASHBOARD_PATH}`,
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
        image: `${origin}${GROWTH_DASHBOARD_PATH}`,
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

      <header className="mkt-growth">
        <p className="mkt-growth-kicker">Shopify App · Free plan available</p>
        <h1 className="mkt-growth-h1">
          All-in-One Shopify App to{" "}
          <span className="mkt-growth-accent">Grow Your Store</span>
        </h1>
        <p className="mkt-growth-lead">
          AI SEO, Product Images, Inventory and Payment Sync — in one easy app.
        </p>

        <div className={`mkt-growth-cards${showPaySync ? "" : " mkt-growth-cards--solo"}`}>
          <article className="mkt-growth-card mkt-growth-card-seo">
            <p className="mkt-growth-tag mkt-growth-tag-seo">AI SEO</p>
            <h2>AI SEO &amp; Image Optimization</h2>
            <p>
              Improve product visibility, create better content and optimize
              product images with AI.
            </p>
            <ul>
              <li>Bulk AI ALT text for product images</li>
              <li>Image SEO scan &amp; AI ALT text</li>
              <li>Product titles &amp; descriptions with AI</li>
              <li>Create AI Image on each product page</li>
              <li>AI SEO Suite (IndexNow, sitemap, schema…)</li>
              <li>Stock alerts &amp; new products</li>
            </ul>
            <p className="mkt-growth-status">34 images scanned · free plan</p>
            <a className="mkt-growth-btn mkt-growth-btn-seo" href="/shopify-seo">
              AI SEO &amp; Image Optimization →
            </a>
          </article>

          {showPaySync ? (
            <article className="mkt-growth-card mkt-growth-card-pay">
              <p className="mkt-growth-tag mkt-growth-tag-pay">PAYMENTS</p>
              <h2>PayPal and Razorpay Sync</h2>
              <p>
                Sync tracking numbers to PayPal and other payment providers,
                review the queue, and map orders that need a provider ID.
              </p>
              <ul>
                <li>PayPal tracking sync</li>
                <li>Order &amp; fulfillment queue</li>
                <li>Manual PayPal / provider mapping</li>
                <li>Historical order import</li>
              </ul>
              <p className="mkt-growth-status mkt-growth-status-ok">
                PayPal connected · does not process payments
              </p>
              <a
                className="mkt-growth-btn mkt-growth-btn-pay"
                href="/shopify-paypal-tracking"
              >
                PayPal and Razorpay Sync →
              </a>
            </article>
          ) : null}
        </div>

        <figure className="mkt-growth-visual">
          <img
            src={GROWTH_DASHBOARD_PATH}
            width={1024}
            height={576}
            alt={HOME_IMAGE_ALT}
            decoding="async"
            fetchPriority="high"
          />
        </figure>

        <div className="mkt-growth-cta">
          <a
            className="mkt-btn mkt-btn-shopify"
            href={appStoreUrl}
            target="_blank"
            rel="noreferrer"
          >
            Install on Shopify → Free plan
          </a>
          <p className="mkt-fine">
            Search App Store for <code>jayendra.online</code> · Quick setup · No
            coding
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
      </section>

      <section className="mkt-panel mkt-developer" id="developer">
        <p className="mkt-note">Developer &amp; support</p>
        <h2>Built by jayendra.online</h2>
        <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
          Install <strong>AI SEO &amp; PaySync</strong>, try it on your live
          shop, leave an honest App Store review if it helped, then contact the
          developer for free bonus AI credits (real stores only).
        </p>
        <div className="mkt-actions">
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
      </section>
    </MarketingShell>
  );
}
