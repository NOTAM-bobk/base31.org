import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SketchSquiggle } from "@/components/sketch-marks";
import { categories, categoryGroups, getCategoriesForSite } from "@/data/categories";
import { useAllSites } from "@/lib/directory-store";

export function CategoriesContent({ showBackLink = false }: { showBackLink?: boolean }) {
  const allSites = useAllSites();
  const counts = useMemo(() => {
    const next: Record<string, number> = {};
    for (const site of allSites) {
      for (const category of getCategoriesForSite(site)) {
        next[category.slug] = (next[category.slug] ?? 0) + 1;
      }
    }
    return next;
  }, [allSites]);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-10 sm:pt-28">
      {showBackLink ? (
        <PageBreadcrumbs items={[{ label: "Home", to: "/" }, { label: "Categories" }]} />
      ) : null}

      <header
        className={
          showBackLink ? "rise-in sketch-rule-b mt-6 pb-8 sm:mt-8" : "rise-in sketch-rule-b pb-8"
        }
      >
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Categories
        </h1>
        <SketchSquiggle className="mt-4 h-3 w-32 text-brand" />
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every site in base31.org, sorted into a small number of useful collections.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{allSites.length}</span> sites across{" "}
          <span className="font-semibold text-foreground">{categories.length}</span> categories
        </p>
      </header>

      <p className="mt-4 text-xs text-muted-foreground sm:hidden">
        Swipe sideways to see all category groups
      </p>
      <div className="rise-in no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-10 sm:block sm:space-y-12 sm:overflow-visible sm:px-0 sm:pb-0">
        {categoryGroups.map((group) => {
          const groupCategories = categories.filter((category) => category.group === group);
          const groupCount = groupCategories.reduce(
            (sum, category) => sum + (counts[category.slug] ?? 0),
            0,
          );
          return (
            <section
              key={group}
              aria-labelledby={`group-${group}`}
              className="w-[84vw] max-w-[21rem] shrink-0 snap-start rounded-2xl border border-border bg-card p-4 shadow-[3px_3px_0_var(--sketch-shadow)] sm:w-auto sm:max-w-none sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
            >
              <div className="flex items-baseline justify-between border-b border-dashed border-border pb-3">
                <h2
                  id={`group-${group}`}
                  className="text-sm font-semibold tracking-[-0.01em] text-foreground"
                >
                  {group}
                </h2>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {groupCount} listings
                </span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10">
                {groupCategories.map((category) => {
                  const visual = categoryVisuals[category.slug];
                  const Icon = visual.icon;
                  const count = counts[category.slug] ?? 0;

                  return (
                    <li key={category.slug} className="border-b border-dashed border-border">
                      <Link
                        to="/categories/$slug"
                        params={{ slug: category.slug }}
                        className="group flex items-center gap-3.5 rounded-sm py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-foreground/70 bg-card shadow-[0_2px_0_var(--sketch-shadow)] transition-transform duration-200 motion-safe:group-hover:-rotate-6">
                          <Icon
                            className="size-[18px] text-foreground/70"
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="text-[15px] font-semibold text-foreground transition-colors group-hover:text-brand">
                              {category.name}
                            </span>
                            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                              {count} {count === 1 ? "site" : "sites"}
                            </span>
                          </span>
                          <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">
                            {category.description}
                          </span>
                        </span>
                        <ChevronRight
                          className="size-4 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
