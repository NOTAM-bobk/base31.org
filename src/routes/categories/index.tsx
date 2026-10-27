import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { categoryVisuals } from "@/components/category-visuals";
import { categories, categoryGroups, getCategoryCount } from "@/data/categories";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/categories/")({
  head: () => ({
    meta: [
      { title: "Categories — Newbase" },
      {
        name: "description",
        content: "Browse every corner of Newbase: games, design, AI tools, directories and more.",
      },
      { property: "og:title", content: "Categories — Newbase" },
      {
        property: "og:description",
        content: "Browse every corner of Newbase: games, design, AI tools, directories and more.",
      },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      <Link
        to="/"
        className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft
          className="size-4 transition-transform group-hover:-translate-x-0.5"
          strokeWidth={1.75}
          aria-hidden
        />
        Back to Discover
      </Link>

      <header className="mt-6 border-b border-border pb-8 sm:mt-8">
        <h1 className="font-display text-5xl leading-none text-foreground sm:text-6xl">
          Categories
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every site in Newbase, sorted into a small number of useful collections.
        </p>
      </header>

      <div className="mt-10 space-y-12">
        {categoryGroups.map((group) => (
          <section key={group} aria-labelledby={`group-${group}`}>
            <h2
              id={`group-${group}`}
              className="text-[13px] font-normal uppercase tracking-[0.14em] text-muted-foreground"
            >
              {group}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories
                .filter((category) => category.group === group)
                .map((category) => {
                  const visual = categoryVisuals[category.slug];
                  const Icon = visual.icon;
                  const count = getCategoryCount(category.slug);

                  return (
                    <Link
                      key={category.slug}
                      to="/categories/$slug"
                      params={{ slug: category.slug }}
                      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "flex size-10 items-center justify-center rounded-lg border",
                            visual.tileClass,
                          )}
                        >
                          <Icon
                            className={cn("size-[18px]", visual.iconClass)}
                            strokeWidth={1.7}
                            aria-hidden
                          />
                        </span>
                        <span className="rounded-full bg-muted px-2 py-1 text-[11px] tabular-nums text-muted-foreground">
                          {count} {count === 1 ? "site" : "sites"}
                        </span>
                      </div>

                      <h3 className="mt-4 text-[15px] font-medium text-foreground">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {category.description}
                      </p>

                      <span className="mt-auto inline-flex items-center gap-0.5 pt-4 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                        Browse
                        <ChevronRight
                          className="size-3.5 transition-transform group-hover:translate-x-0.5"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      </span>
                    </Link>
                  );
                })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
