/** Client-safe marketing constants (do not import shopify.server here). */
export const MARKETING_ORIGIN = "https://seoi.in";

export const DEFAULT_APP_STORE_URL =
  "https://apps.shopify.com/ai-product-descriptions-seo";

export const HERO_BANNER_PATH = "/seoi-hero-banner.jpg";

export function marketingMeta(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
}) {
  const url = `${MARKETING_ORIGIN}${input.path}`;
  const image = input.image
    ? input.image.startsWith("http")
      ? input.image
      : `${MARKETING_ORIGIN}${input.image}`
    : undefined;

  const tags = [
    { title: input.title },
    { name: "description", content: input.description },
    { name: "robots", content: "index, follow" },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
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
      { name: "twitter:image", content: image },
    );
  }

  return tags;
}
