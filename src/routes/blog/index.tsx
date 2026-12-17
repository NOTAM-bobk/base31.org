import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Sparkles } from "lucide-react";
import { blogAccents } from "@/components/blog-visuals";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { blogPosts, formatBlogDate, type BlogPost } from "@/data/blog";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildSeo,
  organizationRef,
  websiteRef,
  type JsonLd,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blog/")({
  head: () => {
    const path = "/blog";
    const url = absoluteUrl(path);
    const title = "base31.org Blog — Website Discovery & Indie Web Guides";
    const description =
      "Guides to finding new websites, submitting your site to a directory, promoting an indie project and exploring the small web. Notes from the base31.org editors.";
    const blogId = `${url}#blog`;
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": blogId,
        url,
        name: title,
        description,
        isPartOf: websiteRef(),
        publisher: organizationRef(),
        inLanguage: "en",
        blogPost: [...blogPosts]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            url: absoluteUrl(`/blog/${post.slug}`),
            datePublished: `${post.date}T12:00:00.000Z`,
            dateModified: `${post.date}T12:00:00.000Z`,
            author: { "@type": "Organization", name: post.author },
            publisher: organizationRef(),
          })),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Blog", path },
      ]),
    ];

    return buildSeo({ title, description, path, jsonLd });
  },
  component: BlogPage,
});

function PostMeta({ post }: { post: BlogPost }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
        {post.readingMinutes} min read
      </span>
    </span>
  );
}

function FeaturedPost({ post }: { post: BlogPost }) {
  const accent = blogAccents[post.accent];
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group grid overflow-hidden rounded-[28px] border border-border bg-card shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_24px_60px_-46px_rgba(21,19,30,0.55)] transition-[transform,border-color,box-shadow] duration-300 hover:border-brand-border/70 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_30px_70px_-40px_rgba(220,38,38,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
    >
      <div
        aria-hidden="true"
        className={cn(
          "relative flex min-h-56 items-end overflow-hidden bg-gradient-to-br p-6 sm:min-h-72 sm:p-8",
          accent.coverClass,
        )}
      >
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_top,black,transparent_80%)]" />
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-white/25 blur-2xl" />
        <Sparkles
          className="absolute right-6 top-6 size-8 text-white/80 sm:size-10"
          strokeWidth={1.4}
        />
        <span className="relative font-display text-4xl font-semibold leading-[0.92] tracking-[-0.05em] text-white sm:text-5xl">
          {post.topic}
        </span>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
              accent.chipClass,
            )}
          >
            Latest post
          </span>
          <PostMeta post={post} />
        </div>
        <h2 className="mt-4 text-balance font-display text-3xl font-semibold leading-[0.98] tracking-[-0.045em] text-foreground sm:text-4xl">
          {post.title}
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {post.excerpt}
        </p>
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
          Read the post
          <ArrowUpRight
            className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

function PostCard({ post }: { post: BlogPost }) {
  const accent = blogAccents[post.accent];
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group flex h-full flex-col rounded-[24px] border border-border bg-card p-6 transition-[transform,border-color,box-shadow] duration-300 hover:border-brand-border/70 hover:shadow-[0_22px_50px_-34px_rgba(220,38,38,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
            accent.chipClass,
          )}
        >
          <span className={cn("size-1.5 rounded-full", accent.dotClass)} aria-hidden="true" />
          {post.topic}
        </span>
        <PostMeta post={post} />
      </div>
      <h3 className="mt-4 font-display text-2xl font-semibold leading-[1.02] tracking-[-0.035em] text-foreground">
        {post.title}
      </h3>
      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {post.excerpt}
      </p>
      <span
        className={cn(
          "mt-auto inline-flex items-center gap-1 pt-5 text-xs font-semibold",
          accent.textClass,
        )}
      >
        Read the post
        <ArrowUpRight
          className="size-3.5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

function BlogPage() {
  const [featured, ...rest] = blogPosts;

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      <PageBreadcrumbs items={[{ label: "Home", to: "/" }, { label: "Blog" }]} />

      <header className="rise-in mt-6 border-b border-border pb-8 sm:mt-8">
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Notes from base31.org
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Short reads on curation, new collections, writing a listing people want to click, and the
          small corners of the web worth keeping.
        </p>
      </header>

      {featured ? (
        <div className="rise-in mt-10">
          <FeaturedPost post={featured} />
        </div>
      ) : null}

      {rest.length > 0 ? (
        <section aria-labelledby="more-posts-heading" className="mt-12">
          <h2
            id="more-posts-heading"
            className="text-sm font-semibold tracking-[-0.01em] text-muted-foreground"
          >
            More posts
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {rest.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-14 flex flex-col items-start gap-5 rounded-[28px] border border-border bg-gradient-to-br from-brand-soft via-card to-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl">
            Made something small and useful?
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Vote for three sites you like, then put your own on the map. It is free and takes a few
            minutes.
          </p>
        </div>
        <Link
          to="/submit"
          className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-95"
        >
          Submit your site
          <ArrowUpRight
            className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            strokeWidth={2}
            aria-hidden="true"
          />
        </Link>
      </section>
    </main>
  );
}
