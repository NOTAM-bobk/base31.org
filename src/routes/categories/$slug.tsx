import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteCard } from "@/components/site-card";
import { SketchSquiggle } from "@/components/sketch-marks";
import {
  categories,
  getCategory,
  getSitesForCategory,
  getSitesForCategoryFrom,
} from "@/data/categories";
import { useAllSites } from "@/lib/directory-store";
import {
  SITE_OG_IMAGE,
  absoluteUrl,
  breadcrumbJsonLd,
  buildSeo,
  organizationRef,
  websiteRef,
  type JsonLd,
} from "@/lib/seo";

export const Route = createFileRoute("/categories/$slug")({
  loader: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) {
      return buildSeo({
        title: "Category not found — base31.org",
        description:
          "This collection could not be found. Browse every website category on base31.org instead.",
        path: `/categories/${params.slug}`,
        noIndex: true,
      });
    }

    const path = `/categories/${category.slug}`;
    const url = absoluteUrl(path);
    const title = `${category.name} — Hand-Picked Sites | base31.org`;
    const description = `${category.description} Browse hand-picked websites in this collection, vote for favorites and submit your own.`;
    const sites = getSitesForCategory(category.slug);
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: websiteRef(),
        about: organizationRef(),
        publisher: organizationRef(),
        inLanguage: "en",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl(SITE_OG_IMAGE),
          width: 1200,
          height: 630,
        },
        mainEntity: {
          "@type": "ItemList",
          name: `${category.name} sites on base31.org`,
          numberOfItems: sites.length,
          itemListElement: sites.map((site, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: site.name,
            url: site.url,
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Categories", path: "/categories" },
        { name: category.name, path },
      ]),
    ];

    return buildSeo({ title, description, path, jsonLd });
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
    <main className="mx-auto max-w-7xl px-5 pb-20 pt-24 sm:px-8 sm:pt-28">
      <PageBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Categories", to: "/categories" },
          { label: category.name },
        ]}
      />

      <header className="rise-in sketch-rule-b mt-6 pb-8 sm:mt-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 -rotate-3 items-center justify-center rounded-full border-2 border-foreground/80 bg-card shadow-[0_3px_0_var(--sketch-shadow)]">
            <Icon className="size-5 text-foreground/70" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="text-sm font-medium text-muted-foreground">{category.group}</span>
        </div>
        <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          {category.name}
        </h1>
        <SketchSquiggle className="mt-4 h-3 w-32 text-brand" />
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {category.description}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{categorySites.length}</span>{" "}
          {categorySites.length === 1 ? "site" : "sites"} in this collection
        </p>
      </header>

      {categorySites.length ? (
        <div className="rise-in mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categorySites.map((site) => (
            <SiteCard key={site.url} site={site} />
          ))}
        </div>
      ) : (
        <p className="rise-in mt-8 rounded-2xl border-2 border-dashed border-foreground/20 bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          Nothing here yet. New finds land every week.
        </p>
      )}

      <nav aria-label="Other categories" className="rise-in sketch-rule mt-14 pt-8">
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground">Keep exploring</h2>
        <ul className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {getOtherCategories(category.slug).map((other) => (
            <li key={other.slug} className="border-b border-dashed border-border">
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
