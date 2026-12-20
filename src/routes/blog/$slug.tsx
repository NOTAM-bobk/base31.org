import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";
import { blogAccents } from "@/components/blog-visuals";
import { categoryVisuals } from "@/components/category-visuals";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SketchSquiggle } from "@/components/sketch-marks";
import { blogPosts, formatBlogDate, getBlogPost, type BlogBlock, type BlogPost } from "@/data/blog";
import { getCategory } from "@/data/categories";
import {
  SITE_OG_IMAGE,
  absoluteUrl,
  breadcrumbJsonLd,
  buildSeo,
  organizationRef,
  type JsonLd,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

const LEGACY_BLOG_SLUGS: Record<string, string> = {
  "how-a-site-lands-on-newbase": "how-a-site-lands-on-base31-org",
};

function getRelatedPosts(post: BlogPost) {
  const others = blogPosts.filter((entry) => entry.slug !== post.slug);
  const sameTopic = others.filter((entry) => entry.topic === post.topic);
  const otherTopics = others.filter((entry) => entry.topic !== post.topic);
  return [...sameTopic, ...otherTopics].slice(0, 2);
}

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const legacySlug = LEGACY_BLOG_SLUGS[params.slug];
    if (legacySlug) {
      throw redirect({
        to: "/blog/$slug",
        params: { slug: legacySlug },
        statusCode: 301,
      });
    }
    const post = getBlogPost(params.slug);
    if (!post) {
      // Retired posts from the earlier blog go to the blog index instead of a 404.
      throw redirect({ to: "/blog", statusCode: 301 });
    }
    return { post, related: getRelatedPosts(post) };
  },
  head: ({ params }) => {
    const post = getBlogPost(params.slug);
    if (!post) {
      return buildSeo({
        title: "Post not found — base31.org",
        description:
          "This blog post could not be found. Browse the base31.org blog for website discovery guides and notes.",
        path: `/blog/${params.slug}`,
        noIndex: true,
      });
    }

    const path = `/blog/${post.slug}`;
    const url = absoluteUrl(path);
    const title = `${post.title} — base31.org`;
    const publishedTime = `${post.date}T12:00:00.000Z`;
    const keywords = post.tags ?? [post.topic];
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.excerpt,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        image: [absoluteUrl(SITE_OG_IMAGE)],
        datePublished: publishedTime,
        dateModified: publishedTime,
        author: { "@type": "Organization", name: post.author },
        publisher: organizationRef(),
        isPartOf: { "@id": `${absoluteUrl("/blog")}#blog` },
        articleSection: post.topic,
        keywords: keywords.join(", "),
        inLanguage: "en",
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: post.title, path },
      ]),
    ];

    return buildSeo({
      title,
      description: post.excerpt,
      path,
      type: "article",
      article: {
        publishedTime,
        modifiedTime: publishedTime,
        section: post.topic,
      },
      jsonLd,
    });
  },
  component: BlogPostPage,
});

function BlogBlockView({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case "heading":
      return (
        <h2 className="pt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[1.7rem]">
          {block.text}
        </h2>
      );
    case "paragraph":
      return (
        <p className="text-[15px] leading-[1.8] text-foreground/85 sm:text-base">{block.text}</p>
      );
    case "list":
      return (
        <ul className="list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-foreground/85 marker:text-brand sm:text-base">
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              {item}
            </li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote className="rounded-r-2xl border-l-2 border-brand bg-brand-soft/50 py-4 pl-5 pr-4 font-display text-xl leading-snug tracking-[-0.02em] text-foreground sm:text-2xl">
          {block.text}
        </blockquote>
      );
    case "categories":
      return (
        <ul className="flex flex-wrap gap-2 pt-1">
          {block.slugs.map((slug) => {
            const category = getCategory(slug);
            if (!category) return null;
            const visual = categoryVisuals[category.slug];
            const Icon = visual.icon;
            return (
              <li key={slug}>
                <Link
                  to="/categories/$slug"
                  params={{ slug: category.slug }}
                  className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground/85 transition-[border-color,color,transform] duration-200 hover:border-brand-border/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-0.5"
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-lg border",
                      visual.tileClass,
                    )}
                  >
                    <Icon
                      className={cn("size-3.5", visual.iconClass)}
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </span>
                  {category.name}
                  <ArrowUpRight
                    className="size-3 text-muted-foreground transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      );
  }
}

function BlogPostPage() {
  const { post, related } = Route.useLoaderData();
  const accent = blogAccents[post.accent];

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      <PageBreadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Blog", to: "/blog" }, { label: post.title }]}
      />

      <article className="rise-in mt-6">
        <header className="sketch-rule-b mx-auto max-w-3xl pb-8 sm:mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                accent.chipClass,
              )}
            >
              <span className={cn("size-1.5 rounded-full", accent.dotClass)} aria-hidden="true" />
              {post.topic}
            </span>
            <time dateTime={post.date} className="text-xs text-muted-foreground">
              {formatBlogDate(post.date)}
            </time>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
              {post.readingMinutes} min read
            </span>
          </div>
          <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-[0.97] tracking-[-0.05em] text-foreground sm:text-6xl">
            {post.title}
          </h1>
          <SketchSquiggle className="mt-4 h-3 w-36 text-brand" />
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
          <p className="mt-6 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{post.author}</span>
            <span aria-hidden="true" className="mx-2 text-muted-foreground/50">
              /
            </span>
            {post.authorRole}
          </p>
        </header>

        <div className="mx-auto mt-10 grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
          <div className="mx-auto w-full max-w-2xl space-y-6">
            {post.blocks.map((block, index) => (
              <BlogBlockView key={index} block={block} />
            ))}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="sketch-panel rounded-2xl bg-card p-5">
              <h2 className="font-display text-lg font-semibold tracking-[-0.025em] text-foreground">
                More from the blog
              </h2>
              <ul className="mt-4 space-y-4">
                {related.map((entry) => {
                  const entryAccent = blogAccents[entry.accent];
                  return (
                    <li key={entry.slug}>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: entry.slug }}
                        className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-card"
                      >
                        <span
                          className={cn(
                            "text-[11px] font-semibold uppercase tracking-wide",
                            entryAccent.textClass,
                          )}
                        >
                          {entry.topic}
                        </span>
                        <span className="mt-1 block text-sm font-semibold leading-snug tracking-[-0.015em] text-foreground transition-colors group-hover:text-brand">
                          {entry.title}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {formatBlogDate(entry.date)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="sketch-panel is-brand rounded-2xl bg-card p-5">
              <p className="text-sm font-semibold text-foreground">Have a site to add?</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Vote for three sites you like, then put yours on the map.
              </p>
              <Link
                to="/submit"
                className="sketch-btn sketch-btn-ink group mt-4 inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Submit your site
                <ArrowUpRight
                  className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </aside>
        </div>

        <div className="sketch-rule mx-auto mt-12 flex max-w-2xl items-center justify-between gap-4 pt-6">
          <Link
            to="/blog"
            className="sketch-link group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowLeft
              className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            All posts
          </Link>
          <Link
            to="/submit"
            className="sketch-link inline-flex items-center gap-1.5 text-sm font-semibold text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Submit a site
            <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </article>
    </main>
  );
}
