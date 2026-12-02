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
            Install on Shopify →
          </a>
          <p className="mkt-fine">
            Free plan available · Quick setup · No coding ·{" "}
            <a href="/shopify-seo">See how it works</a>
            {" · "}
            <a href="https://support.seoi.in/faq">Read documentation</a>
          </p>
        </div>
      </header>
    </MarketingShell>
  );
}
