import { blogPosts } from "@/data/blog";
import { categories } from "@/data/categories";
import { legalDocs } from "@/data/legal";
import { absoluteUrl } from "@/lib/seo";

export type SitemapEntry = {
  path: string;
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: string;
};

function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function latestDate(values: string[]): string {
  return values.reduce((latest, value) => (value > latest ? value : latest), "");
}

export function getSitemapEntries(): SitemapEntry[] {
  const sortedPosts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));
  const latestContentDate = latestDate([
    ...sortedPosts.map((post) => post.date),
    ...legalDocs.map((doc) => doc.updatedIso),
  ]);
  const latestPostDate = sortedPosts[0]?.date ?? latestContentDate;

  return [
    {
      path: "/",
      lastmod: latestContentDate,
      changefreq: "daily",
      priority: "1.0",
    },
    {
      path: "/about",
      lastmod: latestContentDate,
      changefreq: "monthly",
      priority: "0.6",
    },
    {
      path: "/submit",
      lastmod: latestContentDate,
      changefreq: "monthly",
      priority: "0.8",
    },
    {
      path: "/categories",
      lastmod: latestContentDate,
      changefreq: "weekly",
      priority: "0.8",
    },
    {
      path: "/badge",
      lastmod: latestContentDate,
      changefreq: "monthly",
      priority: "0.5",
    },
    ...categories.map((category) => ({
      path: `/categories/${category.slug}`,
      lastmod: latestContentDate,
      changefreq: "weekly" as const,
      priority: "0.7",
    })),
    {
      path: "/blog",
      lastmod: latestPostDate,
      changefreq: "weekly",
      priority: "0.9",
    },
    ...sortedPosts.map((post) => ({
      path: `/blog/${post.slug}`,
      lastmod: post.date,
      changefreq: "monthly" as const,
      priority: "0.8",
    })),
    ...legalDocs.map((doc) => ({
      path: `/${doc.slug}`,
      lastmod: doc.updatedIso,
      changefreq: "yearly" as const,
      priority: "0.3",
    })),
  ];
}

export function buildSitemapXml(): string {
  const entries = getSitemapEntries();
  const urls = entries
    .map((entry) =>
      [
        "  <url>",
        `    <loc>${xmlEscape(absoluteUrl(entry.path))}</loc>`,
        `    <lastmod>${entry.lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        "  </url>",
      ].join("\n"),
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
