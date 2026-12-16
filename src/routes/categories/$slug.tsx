import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { categories, getCategory, getCategoryForSite } from "@/data/categories";
import { useAllSites } from "@/lib/directory-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/categories/$slug")({
  loader: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ params }) => {
    const category = getCategory(params.slug);
    const title = category ? `${category.name} — Newbase` : "Category — Newbase";
    const description = category
      ? category.description
      : "Browse a category of hand-picked sites on Newbase.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useLoaderData();
  const allSites = useAllSites();
  const categorySites = useMemo(
    () => allSites.filter((site) => getCategoryForSite(site)?.slug === category.slug),
    [allSites, category.slug],
  );
  const visual = categoryVisuals[category.slug];
  const Icon = visual.icon;

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      <Link
        to="/categories"
        className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        All categories
      </Link>

      <header className="rise-in mt-6 border-b border-border pb-8 sm:mt-8">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "flex size-11 items-center justify-center rounded-xl border",
              visual.tileClass,
            )}
          >
            <Icon className={cn("size-5", visual.iconClass)} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {category.group}
          </span>
        </div>
        <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          {category.name}
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {category.description}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{categorySites.length}</span>{" "}
          {categorySites.length === 1 ? "site" : "sites"} in this collection
        </p>
      </header>

      {categorySites.length ? (
        <div className="rise-in mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categorySites.map((site) => (
            <SiteCard key={site.url} site={site} />
          ))}
        </div>
      ) : (
        <p className="rise-in mt-8 rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
          Nothing here yet. New finds land every week.
        </p>
      )}

      <nav aria-label="Other categories" className="rise-in mt-14 border-t border-border pt-8">
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-muted-foreground">
          Keep exploring
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {getOtherCategories(category.slug).map((other) => {
            const otherVisual = categoryVisuals[other.slug];
            return (
              <li key={other.slug}>
                <Link
                  to="/categories/$slug"
                  params={{ slug: other.slug }}
                  className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground/80 transition-[color,border-color,transform,translate] duration-200 hover:border-brand-border/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand motion-safe:hover:-translate-y-0.5"
                >
                  <span
                    className={cn("size-1.5 rounded-full", otherVisual.dotClass)}
                    aria-hidden="true"
                  />
                  {other.name}
                  <ChevronRight
                    className="size-3 text-muted-foreground transition-transform motion-safe:group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </main>
  );
}

function getOtherCategories(currentSlug: string) {
  return categories.filter((category) => category.slug !== currentSlug);
}
