/** Client-safe marketing constants (do not import shopify.server here). */
export const MARKETING_ORIGIN = "https://seoi.in";

export const DEFAULT_APP_STORE_URL =
  "https://apps.shopify.com/ai-product-descriptions-seo";

export const HERO_BANNER_PATH = "/seoi-hero-banner.jpg";

export const PAYSYNC_BANNER_PATH = "/paysync-hero-banner.jpg";

export const GROWTH_DASHBOARD_PATH = "/seoi-growth-dashboard.jpg";

export function marketingMeta(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}) {
  const url = `${MARKETING_ORIGIN}${input.path}`;
  const image = input.image
    ? input.image.startsWith("http")
      ? input.image
      : `${MARKETING_ORIGIN}${input.image}`
    : undefined;
  const imageAlt =
    input.imageAlt ||
    "SEOi Shopify app for AI product SEO and PayPal order sync";

  const tags = [
    { title: input.title },
    { name: "description", content: input.description },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { name: "author", content: "jayendra.online" },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "en_US" },
    { property: "og:site_name", content: "SEOi" },
    { property: "og:title", content: input.title },
    { property: "og:description", content: input.description },
    { property: "og:url", content: url },
    {
      name: "twitter:card",
      content: image ? "summary_large_image" : "summary",
    },
    { name: "twitter:title", content: input.title },
    { name: "twitter:description", content: input.description },
  ];

  if (image) {
    tags.push(
      { property: "og:image", content: image },
      { property: "og:image:alt", content: imageAlt },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1600" },
      { property: "og:image:height", content: "900" },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: imageAlt },
    );
  }

  return tags;
}
