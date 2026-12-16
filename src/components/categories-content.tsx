import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { categories, categoryGroups, getCategoryForSite } from "@/data/categories";
import { useAllSites } from "@/lib/directory-store";
import { cn } from "@/lib/utils";

export function CategoriesContent({ showBackLink = false }: { showBackLink?: boolean }) {
  const allSites = useAllSites();
  const counts = useMemo(() => {
    const next: Record<string, number> = {};
    for (const site of allSites) {
      const slug = getCategoryForSite(site)?.slug;
      if (slug) next[slug] = (next[slug] ?? 0) + 1;
    }
    return next;
  }, [allSites]);

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      {showBackLink ? (
        <Link
          to="/"
          className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft
            className="size-4 transition-transform group-hover:-translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          Back to Discover
        </Link>
      ) : null}

      <header
        className={
          showBackLink
            ? "rise-in mt-6 border-b border-border pb-8 sm:mt-8"
            : "rise-in border-b border-border pb-8"
        }
      >
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Categories
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every site in Newbase, sorted into a small number of useful collections.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{allSites.length}</span> sites across{" "}
          <span className="font-semibold text-foreground">{categories.length}</span> categories
        </p>
      </header>

      <div className="rise-in mt-10 space-y-12">
        {categoryGroups.map((group) => (
          <section key={group} aria-labelledby={`group-${group}`}>
            <h2
              id={`group-${group}`}
              className="text-sm font-semibold tracking-[-0.01em] text-muted-foreground"
            >
              {group}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories
                .filter((category) => category.group === group)
                .map((category) => {
                  const visual = categoryVisuals[category.slug];
                  const Icon = visual.icon;
                  const count = counts[category.slug] ?? 0;

                  return (
                    <Link
                      key={category.slug}
                      to="/categories/$slug"
                      params={{ slug: category.slug }}
                      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[transform,translate,border-color,box-shadow] duration-300 ease-out hover:border-brand-border/70 hover:shadow-[0_18px_40px_-28px_rgba(91,46,255,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1 motion-safe:active:scale-[0.995]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "flex size-10 items-center justify-center rounded-xl border motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105",
                            visual.tileClass,
                          )}
                        >
                          <Icon
                            className={cn("size-5", visual.iconClass)}
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium tabular-nums text-muted-foreground">
                          {count} {count === 1 ? "site" : "sites"}
                        </span>
                      </div>

                      <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {category.description}
                      </p>

                      <span className="mt-auto inline-flex items-center gap-0.5 pt-4 text-xs font-semibold text-muted-foreground transition-colors group-hover:text-brand">
                        Browse
                        <ChevronRight
                          className="size-3.5 transition-transform motion-safe:group-hover:translate-x-0.5"
                          strokeWidth={2}
                          aria-hidden="true"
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
