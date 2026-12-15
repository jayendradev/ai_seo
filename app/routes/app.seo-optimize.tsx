import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { EmbeddedNavLink } from "../embedded-nav-link";
import { HomeButton } from "../HomeButton";

const SEO_TOOLS = [
  {
    badge: "Images",
    title: "Image SEO & ALT text",
    description:
      "Scan the catalog for missing or weak ALT text, generate AI suggestions in bulk, and apply to Shopify in one flow.",
    href: "/app/seo-dashboard",
    cta: "Scan & optimize images →",
    tone: "seo",
  },
  {
    badge: "Products",
    title: "Product Optimization",
    description:
      "Write AI product SEO & descriptions, titles, and on-page SEO fields. Open a product to Create AI Image and attach it in one click.",
    href: "/app/products",
    cta: "Write & Optimise Products · Create AI Image →",
    tone: "seo",
    highlight: true,
  },
  {
    badge: "Suite",
    title: "AI SEO Suite",
    description: "IndexNow, redirects, sitemap, schema, speed, and more.",
    href: "/app/seo",
    cta: "Open AI SEO Suite →",
    tone: "seo",
  },
  {
    badge: "Inventory",
    title: "Stock & New Product",
    description: "Inventory alerts, stock levels, and create products.",
    href: "/app/manage",
    cta: "Manage Stock & Products →",
    tone: "seo",
  },
  {
    badge: "Billing",
    title: "Plans & billing",
    description: "View your plan, free quota, and upgrade options.",
    href: "/app/billing/plans",
    cta: "View Plans →",
    tone: "neutral",
  },
  {
    badge: "Support",
    title: "Help & support",
    description: "Contact support and track your messages.",
    href: "/app/support?product=seoi",
    cta: "Get Help →",
    tone: "neutral",
  },
] as const;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return {};
};

export default function SeoOptimizeHub() {
  return (
    <s-page heading="AI SEO & Image Optimization">
      <HomeButton />
      <s-section>
        <p className="seoi-hub-intro">
          All AI SEO, image, product, and inventory tools live in this workspace.
          Start with Image SEO or Product Optimization (includes Create AI Image).
        </p>
        <div className="seoi-tool-grid">
          {SEO_TOOLS.map((tool) => (
            <article
              key={tool.title}
              className={
                "highlight" in tool && tool.highlight
                  ? "seoi-tool-card seoi-tool-card--highlight"
                  : "seoi-tool-card"
              }
            >
              <div
                className={`seoi-hub-card__badge${tool.tone === "neutral" ? " seoi-tool-badge--neutral" : ""}`}
              >
                {tool.badge}
              </div>
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
              <div className="seoi-tool-card__actions">
                <EmbeddedNavLink hrefPathname={tool.href} variant="button">
                  {tool.cta}
                </EmbeddedNavLink>
              </div>
            </article>
          ))}
        </div>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
