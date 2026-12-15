import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { EmbeddedNavLink } from "../embedded-nav-link";
import { paysyncEnabled } from "../paysync-feature.server";
import prisma from "../db.server";
import {
  paypalConnectionRepository,
  shopRepository,
} from "../repositories";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const showPaySync = paysyncEnabled();

  const latestScan = await prisma.imageScanRun.findFirst({
    where: { shop, status: "completed" },
    orderBy: { startedAt: "desc" },
    select: { issuesOpen: true, imagesScanned: true },
  });

  let paypalConnected = false;
  if (showPaySync) {
    try {
      const shopRecord = await shopRepository.findByDomain(shop);
      if (shopRecord) {
        const connection = await paypalConnectionRepository.findByShopId(
          shopRecord.id,
        );
        paypalConnected = Boolean(connection);
      }
    } catch {
      paypalConnected = false;
    }
  }

  return {
    imageIssues: latestScan?.issuesOpen ?? null,
    imagesScanned: latestScan?.imagesScanned ?? null,
    paypalConnected,
    showPaySync,
  };
};

export default function HomeHub() {
  const { imageIssues, imagesScanned, paypalConnected, showPaySync } =
    useLoaderData<typeof loader>();

  return (
    <s-page heading="Home">
      <s-section>
        <p className="seoi-hub-intro">
          All-in-One Shopify App — AI SEO, AI Product Images, Inventory and
          Payment Sync.
        </p>
        <div className={`seoi-hub-grid${showPaySync ? "" : " seoi-hub-grid--seo-only"}`}>
          <article className="seoi-hub-card seoi-hub-card--seo">
            <div className="seoi-hub-card__badge">AI SEO</div>
            <h2>AI SEO &amp; Image Optimization</h2>
            <p>
              Improve product visibility, create better content and optimize
              product images with AI.
            </p>
            <ul className="seoi-hub-card__list">
              <li>Bulk AI ALT text for product images</li>
              <li>Image SEO scan &amp; AI ALT text</li>
              <li>Product titles &amp; descriptions with AI</li>
              <li>Create AI Image on each product page</li>
              <li>AI SEO Suite (IndexNow, sitemap, schema…)</li>
              <li>Stock alerts &amp; new products</li>
            </ul>
            <div className="seoi-hub-card__meta">
              {imagesScanned != null
                ? `${imagesScanned} images scanned · ${imageIssues ?? 0} open issues`
                : "No image scan yet"}
            </div>
            <div className="seoi-hub-card__actions">
              <EmbeddedNavLink
                hrefPathname="/app/seo-optimize"
                variant="button"
              >
                AI SEO &amp; Image Optimization →
              </EmbeddedNavLink>
            </div>
          </article>

          {showPaySync ? (
          <article className="seoi-hub-card seoi-hub-card--sync">
            <div className="seoi-hub-card__badge">PAYMENTS</div>
            <h2>PayPal and Razorpay Sync</h2>
            <p>
              Sync tracking numbers to PayPal and other payment providers,
              review the queue, and map orders that need a provider ID.
            </p>
            <ul className="seoi-hub-card__list">
              <li>PayPal tracking sync</li>
              <li>Order &amp; fulfillment queue</li>
              <li>Manual PayPal / provider mapping</li>
              <li>Historical order import</li>
            </ul>
            <div className="seoi-hub-card__meta">
              {paypalConnected
                ? "PayPal connected"
                : "PayPal not connected yet"}
            </div>
            <div className="seoi-hub-card__actions">
              <EmbeddedNavLink hrefPathname="/app/paysync" variant="button">
                PayPal and Razorpay Sync →
              </EmbeddedNavLink>
            </div>
          </article>
          ) : null}
        </div>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
