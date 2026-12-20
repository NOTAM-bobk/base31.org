import { describe, expect, it } from "vitest";
import { blogPosts } from "@/data/blog";
import { categories } from "@/data/categories";
import { legalDocs } from "@/data/legal";
import { SITE_URL, buildLegalSeo, buildSeo } from "@/lib/seo";
import { canonicalRedirectLocation, legacyRedirectPath } from "@/lib/seo-redirects";
import { buildSitemapXml, getSitemapEntries } from "@/lib/sitemap";

describe("SEO metadata", () => {
  it("uses the www.base31.org domain for canonical and social URLs", () => {
    expect(SITE_URL).toBe("https://www.base31.org");
  });

  it("builds canonical, social and robots tags", () => {
    const { meta, links } = buildSeo({
      title: "Example post — base31.org Blog",
      description: "A short description for search engines.",
      path: "/blog/example-post",
    });

    expect(links).toEqual([{ rel: "canonical", href: `${SITE_URL}/blog/example-post` }]);
    expect(meta).toContainEqual({ title: "Example post — base31.org Blog" });
    expect(meta).toContainEqual({
      name: "description",
      content: "A short description for search engines.",
    });
    expect(meta).toContainEqual({ property: "og:url", content: `${SITE_URL}/blog/example-post` });
    expect(meta).toContainEqual({ property: "og:type", content: "website" });
    expect(meta).toContainEqual({ property: "og:image", content: `${SITE_URL}/og-image.png` });
    expect(meta).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
    expect(meta).toContainEqual({
      name: "robots",
      content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    });
  });

  it("adds article metadata, noindex and JSON-LD when asked", () => {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: "Example",
    };
    const { meta } = buildSeo({
      title: "Example",
      description: "Example description",
      path: "/blog/example",
      type: "article",
      noIndex: true,
      article: {
        publishedTime: "2026-12-17T12:00:00.000Z",
        modifiedTime: "2026-12-17T12:00:00.000Z",
        section: "SEO",
      },
      jsonLd: [jsonLd],
    });

    expect(meta).toContainEqual({ property: "og:type", content: "article" });
    expect(meta).toContainEqual({
      property: "article:published_time",
      content: "2026-12-17T12:00:00.000Z",
    });
    expect(meta).toContainEqual({ property: "article:section", content: "SEO" });
    expect(meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    expect(meta).toContainEqual({ "script:ld+json": jsonLd });
  });

  it("builds legal page metadata with a modified date and breadcrumbs", () => {
    const doc = legalDocs.find((entry) => entry.slug === "disclaimer")!;
    const { meta, links } = buildLegalSeo(doc);

    expect(links).toEqual([{ rel: "canonical", href: `${SITE_URL}/disclaimer` }]);
    expect(meta).toContainEqual({ title: "Disclaimer — base31.org" });

    const page = meta.find(
      (entry) =>
        "script:ld+json" in entry &&
        (entry["script:ld+json"] as Record<string, unknown>)["@type"] === "WebPage",
    );
    expect(page).toBeDefined();
    expect((page!["script:ld+json"] as Record<string, unknown>)["dateModified"]).toBe("2026-12-17");

    const breadcrumbs = meta.find(
      (entry) =>
        "script:ld+json" in entry &&
        (entry["script:ld+json"] as Record<string, unknown>)["@type"] === "BreadcrumbList",
    );
    expect(breadcrumbs).toBeDefined();
  });

  it("keeps blog posts newest first with unique slugs", () => {
    const dates = blogPosts.map((post) => post.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(new Set(blogPosts.map((post) => post.slug)).size).toBe(blogPosts.length);
  });
});

describe("canonical redirects", () => {
  it("sends apex, newbase and retired paths to www.base31.org", () => {
    expect(canonicalRedirectLocation("https://base31.org/about")).toBe(
      "https://www.base31.org/about",
    );
    expect(canonicalRedirectLocation("https://newbase.base31.org/?tab=1")).toBe(
      "https://www.base31.org/?tab=1",
    );
    expect(canonicalRedirectLocation("https://www.base31.org/sites/ais-poe")).toBe(
      "https://www.base31.org/",
    );
    expect(canonicalRedirectLocation("https://www.base31.org/explore/cool-apis")).toBe(
      "https://www.base31.org/categories",
    );
    expect(legacyRedirectPath("/our-story")).toBe("/about");
    expect(legacyRedirectPath("/recently-added")).toBe("/");
    expect(legacyRedirectPath("/fr/")).toBe("/");
  });

  it("leaves live www pages and other subdomains alone", () => {
    expect(canonicalRedirectLocation("https://www.base31.org/blog")).toBeNull();
    expect(canonicalRedirectLocation("https://githubexplorer.base31.org/")).toBeNull();
    expect(canonicalRedirectLocation("http://localhost:3007/")).toBeNull();
  });
});

describe("sitemap", () => {
  it("lists every public page, category, blog post and legal document", () => {
    const paths = getSitemapEntries().map((entry) => entry.path);

    expect(paths).toContain("/");
    expect(paths).toContain("/about");
    expect(paths).toContain("/submit");
    expect(paths).toContain("/categories");
    expect(paths).toContain("/badge");
    expect(paths).toContain("/blog");
    for (const category of categories) {
      expect(paths).toContain(`/categories/${category.slug}`);
    }
    for (const post of blogPosts) {
      expect(paths).toContain(`/blog/${post.slug}`);
    }
    for (const doc of legalDocs) {
      expect(paths).toContain(`/${doc.slug}`);
    }
    expect(paths.some((path) => path.startsWith("/api/"))).toBe(false);
  });

  it("builds valid XML with absolute links and the expected URL count", () => {
    const entries = getSitemapEntries();
    const xml = buildSitemapXml();

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain(`<loc>${SITE_URL}/blog/how-to-find-new-websites</loc>`);
    expect(xml).toContain(`<loc>${SITE_URL}/editorial-policy</loc>`);
    expect(xml.match(/<url>/g)?.length).toBe(entries.length);
    expect(xml.endsWith("</urlset>\n")).toBe(true);
  });
});
