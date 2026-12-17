import type { LegalDoc } from "@/data/legal";

export const SITE_URL = "https://newbase.base31.org";
export const SITE_NAME = "base31.org";
export const SITE_TAGLINE = "Find the Undiscovered";
export const SITE_DEFAULT_TITLE = "base31.org — Find the Undiscovered";
export const SITE_DEFAULT_DESCRIPTION =
  "base31.org is a hand-picked directory of fresh indie websites, useful tools, browser games and creative projects. Vote for favorites or submit your site free.";
export const SITE_OG_IMAGE = "/og-image.png";
export const SITE_OG_IMAGE_ALT = "base31.org — a hand-picked directory of new and useful websites";
export const ROBOTS_INDEX =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const ROBOTS_NOINDEX = "noindex, nofollow";

export type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function websiteRef() {
  return { "@id": `${SITE_URL}/#website` };
}

export function organizationRef() {
  return { "@id": `${SITE_URL}/#organization` };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/icon-512.png"),
          width: 512,
          height: 512,
        },
        description:
          "base31.org is a hand-picked website directory for discovering fresh indie sites, useful tools, browser games and creative projects.",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: SITE_DEFAULT_TITLE,
        url: SITE_URL,
        description: SITE_DEFAULT_DESCRIPTION,
        inLanguage: "en",
        publisher: organizationRef(),
      },
    ],
  };
}

export type SeoArticle = {
  publishedTime: string;
  modifiedTime?: string;
  section?: string;
};

export type SeoOptions = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: string;
  imageAlt?: string;
  noIndex?: boolean;
  article?: SeoArticle;
  jsonLd?: JsonLd[];
};

/**
 * Shared page metadata: canonical URL, Open Graph, Twitter card, robots and
 * optional JSON-LD. Child route metas override matching root tags.
 */
export function buildSeo(options: SeoOptions) {
  const url = absoluteUrl(options.path);
  const image = absoluteUrl(options.image ?? SITE_OG_IMAGE);
  const imageAlt = options.imageAlt ?? SITE_OG_IMAGE_ALT;

  const meta: Array<Record<string, unknown>> = [
    { title: options.title },
    { name: "description", content: options.description },
    { name: "robots", content: options.noIndex ? ROBOTS_NOINDEX : ROBOTS_INDEX },
    { property: "og:title", content: options.title },
    { property: "og:description", content: options.description },
    { property: "og:url", content: url },
    { property: "og:type", content: options.type ?? "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: options.title },
    { name: "twitter:description", content: options.description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: imageAlt },
  ];

  if (options.article) {
    const article = options.article;
    meta.push({ property: "article:published_time", content: article.publishedTime });
    if (article.modifiedTime) {
      meta.push({ property: "article:modified_time", content: article.modifiedTime });
    }
    if (article.section) {
      meta.push({ property: "article:section", content: article.section });
    }
  }

  for (const entry of options.jsonLd ?? []) {
    meta.push({ "script:ld+json": entry });
  }

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  };
}

export function buildLegalSeo(doc: LegalDoc) {
  const path = `/${doc.slug}`;
  const url = absoluteUrl(path);
  const title = `${doc.title} — ${SITE_NAME}`;
  const jsonLd: JsonLd[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description: doc.summary,
      isPartOf: websiteRef(),
      about: organizationRef(),
      inLanguage: "en",
      dateModified: doc.updatedIso,
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: absoluteUrl(SITE_OG_IMAGE),
        width: 1200,
        height: 630,
      },
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: doc.title, path },
    ]),
  ];

  return buildSeo({
    title,
    description: doc.summary,
    path,
    jsonLd,
  });
}
