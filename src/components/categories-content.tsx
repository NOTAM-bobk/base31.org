import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { categoryVisuals } from "@/components/category-visuals";
import { categories, categoryGroups, getCategoryCount } from "@/data/categories";
import { sites } from "@/data/sites";

export function CategoriesContent({ showBackLink = false }: { showBackLink?: boolean }) {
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
            aria-hidden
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
        <h1 className="font-display text-5xl leading-none text-foreground sm:text-6xl">
          Categories
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every site in Newbase, sorted into a small number of useful collections.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{sites.length}</span> sites across{" "}
          <span className="font-medium text-foreground">{categories.length}</span> categories
        </p>
      </header>

      <div className="rise-in mt-10 space-y-12">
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
                      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[transform,translate,border-color,box-shadow] duration-300 ease-out hover:border-foreground/20 hover:shadow-[0_14px_34px_-18px_rgb(0_0_0/0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1 motion-safe:active:scale-[0.995]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Icon
                          className="size-5 text-foreground/70 transition-colors group-hover:text-foreground motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110"
                          strokeWidth={1.6}
                          aria-hidden
                        />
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
                          className="size-3.5 transition-transform motion-safe:group-hover:translate-x-0.5"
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
