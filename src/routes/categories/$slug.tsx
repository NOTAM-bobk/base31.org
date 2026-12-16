import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteCard } from "@/components/site-card";
import {
  categories,
  getCategory,
  getSitesForCategoryFrom,
} from "@/data/categories";
import { useAllSites } from "@/lib/directory-store";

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
    () => getSitesForCategoryFrom(allSites, category.slug),
    [allSites, category.slug],
  );
  const visual = categoryVisuals[category.slug];
  const Icon = visual.icon;

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-10 sm:pt-28">
      <PageBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Categories", to: "/categories" },
          { label: category.name },
        ]}
      />

      <header className="rise-in mt-6 border-b border-border pb-8 sm:mt-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted/50">
            <Icon className="size-5 text-foreground/70" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="text-sm font-medium text-muted-foreground">{category.group}</span>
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
        <div className="rise-in mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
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
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground">
          Keep exploring
        </h2>
        <ul className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {getOtherCategories(category.slug).map((other) => (
            <li key={other.slug} className="border-b border-border/70">
              <Link
                to="/categories/$slug"
                params={{ slug: other.slug }}
                className="group flex items-center justify-between gap-3 rounded-sm py-2.5 text-sm text-foreground/85 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="truncate font-medium">{other.name}</span>
                <ChevronRight
                  className="size-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}

function getOtherCategories(currentSlug: string) {
  return categories.filter((category) => category.slug !== currentSlug);
}
