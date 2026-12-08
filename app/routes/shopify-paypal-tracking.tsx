import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { MarketingShell } from "../marketing/MarketingShell";
import {
  marketingMeta,
  PAYSYNC_BANNER_PATH,
} from "../marketing/shopify-public";
import { loadMarketingInstall } from "../marketing/shopify-public.server";

const PAGE_TITLE =
  "PayPal Shopify Integration | Auto-Sync Fulfillment Tracking – SEOi PaySync";
const PAGE_DESCRIPTION =
  "Automatically sync Shopify fulfillment tracking to PayPal and reduce manual order updates. PaySync does not process payments. Free plan available.";
const PAGE_IMAGE_ALT =
  "PaySync syncs Shopify fulfillment tracking numbers to PayPal automatically";

export const meta: MetaFunction = () =>
  marketingMeta({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/shopify-paypal-tracking",
    image: PAYSYNC_BANNER_PATH,
    imageAlt: PAGE_IMAGE_ALT,
  });

export const loader = async ({ request }: LoaderFunctionArgs) =>
  loadMarketingInstall(request);

export default function PaypalTrackingPage() {
  const { showForm, lastShop, appStoreUrl, origin, showPaySync } =
    useLoaderData<typeof loader>();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: PAGE_TITLE,
        url: `${origin}/shopify-paypal-tracking`,
        description: PAGE_DESCRIPTION,
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${origin}${PAYSYNC_BANNER_PATH}`,
          width: 1600,
          height: 900,
        },
        isPartOf: { "@type": "WebSite", name: "SEOi", url: origin },
        about: {
          "@type": "SoftwareApplication",
          name: "SEOi PaySync",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Shopify",
          image: `${origin}${PAYSYNC_BANNER_PATH}`,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            url: appStoreUrl,
          },
        },
      },
      {
        "@type": "HowTo",
        name: "Sync Shopify fulfillment tracking to PayPal with PaySync",
        description: PAGE_DESCRIPTION,
        step: [
          {
            "@type": "HowToStep",
            name: "Install SEOi",
            text: "Install AI SEO & PaySync from the Shopify App Store (free plan).",
          },
          {
            "@type": "HowToStep",
            name: "Connect PayPal",
            text: "Open the PaySync workspace and connect your PayPal account.",
          },
          {
            "@type": "HowToStep",
            name: "Fulfill in Shopify",
            text: "Add a tracking number when you fulfill an order in Shopify.",
          },
          {
            "@type": "HowToStep",
            name: "Tracking syncs to PayPal",
            text: "PaySync sends that tracking number to PayPal so you do less manual updating.",
          },
        ],
      },
    ],
  };

  return (
    <MarketingShell
      path="/shopify-paypal-tracking"
      showForm={showForm}
      lastShop={lastShop}
      appStoreUrl={appStoreUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="mkt-hero mkt-paysync-hero">
        <figure className="mkt-hero-visual mkt-paysync-visual">
          <img
            src={PAYSYNC_BANNER_PATH}
            width={1600}
            height={900}
            alt={PAGE_IMAGE_ALT}
            decoding="async"
            fetchPriority="high"
          />
        </figure>
        <p className="mkt-kicker mkt-kicker-paypal">PaySync · PayPal Shopify integration</p>
        <h1>
          Automatically sync Shopify fulfillment tracking to PayPal and reduce
          manual order updates
        </h1>
        <p className="mkt-lead">
          Stop copying tracking numbers into PayPal by hand. When you fulfill in
          Shopify, PaySync can send the tracking to PayPal for you. It does{" "}
          <strong>not</strong> process payments or move money.
        </p>
        <div className="mkt-actions">
          <a
            className="mkt-btn mkt-btn-shopify"
            href={appStoreUrl}
            target="_blank"
            rel="noreferrer"
          >
            Install free — start PaySync
          </a>
          <a className="mkt-btn mkt-btn-secondary" href="#how-it-works">
            See how it works
          </a>
        </div>
        <p className="mkt-fine">
          Free plan available · Search App Store for{" "}
          <code>jayendra.online</code> · One SEOi install
        </p>
      </header>

      {!showPaySync ? (
        <p className="mkt-lead">
          PaySync is turned off on this server right now.{" "}
          <a href="/shopify-seo">Product SEO tools</a> are still available in
          the same SEOi app.
        </p>
      ) : (
        <>
          <section className="mkt-split mkt-paysync-split" id="problem">
            <div className="mkt-split-col mkt-problem">
              <p className="mkt-note">The problem</p>
              <h2>Manual PayPal tracking updates waste time</h2>
              <ul>
                <li>You fulfill in Shopify with a carrier tracking number</li>
                <li>PayPal still needs that tracking for many paid orders</li>
                <li>Copy-paste across tabs is slow and easy to miss</li>
                <li>Missed updates mean more buyer messages and support work</li>
              </ul>
            </div>
            <div className="mkt-split-col mkt-solution">
              <p className="mkt-note">The solution</p>
              <h2>PaySync keeps Shopify → PayPal tracking in sync</h2>
              <ul>
                <li>Connect PayPal once inside SEOi</li>
                <li>Fulfill as usual in Shopify Admin</li>
                <li>PaySync sends tracking to PayPal automatically</li>
                <li>Optional tags for PayPal, Razorpay, COD, and more</li>
              </ul>
            </div>
          </section>

          <section className="mkt-panel mkt-demo" id="how-it-works">
            <p className="mkt-note">Working flow</p>
            <h2>How PaySync works (demo steps)</h2>
            <ol className="mkt-demo-steps">
              <li>
                <strong>Install</strong>{" "}
                <a href={appStoreUrl} target="_blank" rel="noreferrer">
                  AI SEO &amp; PaySync
                </a>{" "}
                from the Shopify App Store (Free plan).
              </li>
              <li>
                Open <strong>PayPal and Razorpay Sync</strong> from the app
                Home.
              </li>
              <li>
                <strong>Connect PayPal</strong> and confirm your store orders
                appear in the queue.
              </li>
              <li>
                <strong>Fulfill an order in Shopify</strong> with a tracking
                number — PaySync pushes that tracking to PayPal.
              </li>
            </ol>
            <div className="mkt-demo-board" aria-hidden="true">
              <div className="mkt-demo-card">
                <span className="mkt-demo-label">Shopify</span>
                <p>Order fulfilled</p>
                <p className="mkt-demo-meta">Tracking · 1Z999…</p>
              </div>
              <div className="mkt-demo-arrow">→</div>
              <div className="mkt-demo-card mkt-demo-card-paypal">
                <span className="mkt-demo-label">PayPal</span>
                <p>Tracking synced</p>
                <p className="mkt-demo-meta">Less manual updating</p>
              </div>
            </div>
            <div className="mkt-actions" style={{ marginTop: "1.1rem" }}>
              <a
                className="mkt-btn mkt-btn-shopify"
                href={appStoreUrl}
                target="_blank"
                rel="noreferrer"
              >
                Install on Shopify → Free plan
              </a>
              <a className="mkt-btn mkt-btn-secondary" href="#install">
                More install options
              </a>
            </div>
          </section>

          <section className="mkt-panel" id="includes">
            <p className="mkt-note">What’s included</p>
            <h2>PaySync features</h2>
            <ul>
              <li>Import store orders and show payment provider</li>
              <li>Sync fulfillment tracking to PayPal when connected</li>
              <li>Optional Razorpay tagging alongside PayPal</li>
              <li>Queue, manual mapping, and historical import tools</li>
              <li>Free plan includes a limited number of synced orders</li>
            </ul>
          </section>

          <section className="mkt-panel mkt-secondary-seo" id="also-seo">
            <p className="mkt-note">Also in the same app</p>
            <h2>AI product SEO (separate feature)</h2>
            <p className="mkt-lead" style={{ marginBottom: "0.85rem" }}>
              PaySync is the focus here. In the same SEOi install you can also
              use AI titles, descriptions, and bulk ALT text — when you need
              them. No second app.
            </p>
            <a className="mkt-text-link" href="/shopify-seo">
              Explore the Shopify SEO app features →
            </a>
          </section>

          <section className="mkt-panel mkt-panel-install" id="cta">
            <p className="mkt-note">Start free</p>
            <h2>Install once. Open PaySync in Admin.</h2>
            <p className="mkt-lead" style={{ marginBottom: "1rem" }}>
              Search the App Store for <code>jayendra.online</code>, or use the
              direct listing. After install, open{" "}
              <strong>PayPal and Razorpay Sync</strong> from Home.
            </p>
            <div className="mkt-actions">
              <a
                className="mkt-btn mkt-btn-shopify"
                href={appStoreUrl}
                target="_blank"
                rel="noreferrer"
              >
                Install free — sync tracking to PayPal
              </a>
              <a
                className="mkt-btn mkt-btn-secondary"
                href="https://jayendra.online/"
                target="_blank"
                rel="noreferrer"
              >
                Contact developer
              </a>
            </div>
          </section>
        </>
      )}
    </MarketingShell>
  );
}
