import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { MarketingShell } from "../marketing/MarketingShell";
import { marketingMeta } from "../marketing/shopify-public";
import { loadMarketingInstall } from "../marketing/shopify-public.server";

export const meta: MetaFunction = () =>
  marketingMeta({
    title: "Shopify SEO App | AI Titles, ALT Text & AI Images – SEOi",
    description:
      "Improve Shopify SEO with AI titles, descriptions, ALT text, SEO scans, and AI product image generation. Free plan available.",
    path: "/shopify-seo",
  });

export const loader = async ({ request }: LoaderFunctionArgs) =>
  loadMarketingInstall(request);

export default function ShopifySeoPage() {
  const { showForm, lastShop, appStoreUrl, origin } =
    useLoaderData<typeof loader>();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Shopify product SEO and image ALT text",
    url: `${origin}/shopify-seo`,
    isPartOf: { "@type": "WebSite", name: "SEOi", url: origin },
    description:
      "AI product titles, descriptions, ALT text, and AI product images for Shopify. One install of SEOi.",
  };

  return (
    <MarketingShell
      path="/shopify-seo"
      showForm={showForm}
      lastShop={lastShop}
      appStoreUrl={appStoreUrl}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="mkt-hero">
        <p className="mkt-kicker">Product SEO workspace</p>
        <h1>AI product SEO, ALT text &amp; AI images for Shopify</h1>
        <p className="mkt-lead">
          Optimize product SEO with AI titles and descriptions, fix missing ALT
          text, and generate AI product photos — then apply updates in Shopify.
          Free plan available. Not a ranking guarantee.
        </p>
        <div className="mkt-actions">
          <a className="mkt-btn mkt-btn-primary" href="#install">
            Install SEOi once
          </a>
          <a className="mkt-btn mkt-btn-secondary" href="/shopify-paypal-tracking">
            Need PayPal tracking instead?
          </a>
        </div>
      </header>

      <div className="mkt-panel">
        <h2>What this workspace does</h2>
        <ul>
          <li>AI titles, descriptions &amp; on-page SEO for every product</li>
          <li>Scan &amp; bulk-fix missing or weak image ALT text</li>
          <li>AI product photos — generate and attach in one click</li>
          <li>SEO Suite: IndexNow, redirects, schema, sitemap &amp; links</li>
          <li>Stock tools in the same app if you need them</li>
        </ul>
      </div>
      <div className="mkt-panel">
        <h2>Same app as PaySync</h2>
        <p className="mkt-lead" style={{ margin: 0 }}>
          This is not a second Shopify app. After install, open{" "}
          <strong>SEO &amp; Image Optimization</strong> in SEOi. PayPal tracking
          sync is a separate workspace in the same install.
        </p>
      </div>
    </MarketingShell>
  );
}
