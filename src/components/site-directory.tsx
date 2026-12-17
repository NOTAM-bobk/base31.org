import { ChevronDown, Search, SearchX, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { SiteCard } from "@/components/site-card";
import {
  categories,
  getCategoriesForSite,
  type CategorySlug,
} from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { filterDirectorySites, type DirectoryCategoryFilter } from "@/lib/directory-filter";
import { cn } from "@/lib/utils";

const CHIP_BASE =
  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-[border-color,background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const CHIP_ACTIVE = "border-foreground bg-foreground text-background";
const CHIP_INACTIVE =
  "border-border bg-background text-foreground/85 hover:border-foreground/25 hover:bg-muted/60";

/** The directory shows a short first page, then adds this many sites per click. */
const INITIAL_VISIBLE = 7;
const LOAD_MORE_STEP = 10;

export function SiteDirectory({
  sites,
  searchRequest = 0,
}: {
  sites: readonly DirectorySite[];
  searchRequest?: number;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DirectoryCategoryFilter>("all");
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_VISIBLE);
  const searchRef = useRef<HTMLInputElement>(null);

  // Search runs first so category counts show where matching sites live.
  const queryMatches = useMemo(() => filterDirectorySites(sites, query, "all"), [query, sites]);

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<CategorySlug, number>> = {};
    for (const site of queryMatches) {
      for (const item of getCategoriesForSite(site)) {
        counts[item.slug] = (counts[item.slug] ?? 0) + 1;
      }
    }
    return counts;
  }, [queryMatches]);

  const matchingSites = useMemo(
    () =>
      category === "all"
        ? queryMatches
        : queryMatches.filter((site) =>
            getCategoriesForSite(site).some((item) => item.slug === category),
          ),
    [category, queryMatches],
  );
  const visibleSites = matchingSites.slice(0, visibleLimit);
  const remainingSites = Math.max(0, matchingSites.length - visibleSites.length);

  // A new search or category starts again from the first short page.
  useEffect(() => {
    setVisibleLimit(INITIAL_VISIBLE);
  }, [query, category]);

  // The side menu's Search action scrolls here and focuses the field once the menu closes.
  useEffect(() => {
    if (searchRequest === 0) return;
    const timer = window.setTimeout(() => {
      const section = document.getElementById("all-sites");
      const input = searchRef.current;
      if (!section || !input) return;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      section.scrollIntoView?.({ behavior: reduce ? "auto" : "smooth", block: "start" });
      input.focus({ preventScroll: true });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [searchRequest]);

  const trimmedQuery = query.trim();
  const activeCategory =
    category === "all" ? undefined : categories.find((item) => item.slug === category);
  const hasFilters = trimmedQuery.length > 0 || category !== "all";
  const siteCountLabel = sites.length === 1 ? "site" : "sites";

  const clearSearch = () => {
    setQuery("");
    searchRef.current?.focus();
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    searchRef.current?.focus();
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && query) {
      event.preventDefault();
      setQuery("");
    }
  };

  const emptyTitle = trimmedQuery
    ? activeCategory
      ? `No sites in ${activeCategory.name} match “${trimmedQuery}”`
      : `No sites match “${trimmedQuery}”`
    : activeCategory
      ? `No sites in ${activeCategory.name} yet`
      : "No sites yet";

  return (
    <section
      id="all-sites"
      aria-labelledby="all-sites-heading"
      className="scroll-mt-24 border-t border-border py-8 sm:py-10"
    >
      <div className="mb-6">
        <h2
          id="all-sites-heading"
          className="font-display text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[2.35rem]"
        >
          All sites
        </h2>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Search the full directory or narrow it by category.
        </p>
      </div>

      <div
        role="search"
        aria-label="Search all sites"
        className="rounded-2xl border border-border bg-card p-3 sm:p-4"
      >
        <div className="relative">
          <label htmlFor="site-directory-search" className="sr-only">
            Search sites
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            id="site-directory-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search name or description"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            aria-controls="site-directory-results"
            className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-11 text-base font-medium text-foreground outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-normal placeholder:text-muted-foreground/75 focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={clearSearch}
              className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="mt-3">
          <div className="relative sm:hidden">
            <label htmlFor="site-directory-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="site-directory-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as DirectoryCategoryFilter)}
              className="h-12 w-full appearance-none rounded-xl border border-input bg-background pl-4 pr-10 text-base font-medium text-foreground outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:ring-4 focus:ring-brand/10"
            >
              <option value="all">All categories ({queryMatches.length})</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name} ({categoryCounts[item.slug] ?? 0})
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by category"
            className="hidden flex-wrap gap-1.5 sm:flex"
          >
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={cn(CHIP_BASE, category === "all" ? CHIP_ACTIVE : CHIP_INACTIVE)}
            >
              All
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  category === "all" ? "text-background/70" : "text-muted-foreground",
                )}
              >
                {queryMatches.length}
              </span>
            </button>

            {categories.map((item) => {
              const active = category === item.slug;
              const count = categoryCounts[item.slug] ?? 0;
              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(item.slug)}
                  className={cn(CHIP_BASE, active ? CHIP_ACTIVE : CHIP_INACTIVE)}
                >
                  {item.name}
                  <span
                    className={cn(
                      "text-[11px] tabular-nums",
                      active ? "text-background/70" : "text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-4 mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="text-sm text-muted-foreground"
        >
          {hasFilters || remainingSites > 0 ? (
            <>
              Showing <span className="font-semibold text-foreground">{visibleSites.length}</span>{" "}
              of {sites.length} {siteCountLabel}
            </>
          ) : (
            <>
              <span className="font-semibold text-foreground">{sites.length}</span> {siteCountLabel}{" "}
              in the directory
            </>
          )}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <X className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            Clear filters
          </button>
        ) : null}
      </div>

      {visibleSites.length > 0 ? (
        <>
          <div
            id="site-directory-results"
            className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
          >
            {visibleSites.map((site) => (
              <SiteCard key={site.url} site={site} />
            ))}
          </div>
          {remainingSites > 0 ? (
            <div className="mt-8 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((current) => current + LOAD_MORE_STEP)}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Load more
                <ChevronDown className="size-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <p className="text-xs text-muted-foreground">
                {remainingSites} more {remainingSites === 1 ? "site" : "sites"} to explore
              </p>
            </div>
          ) : null}
        </>
      ) : (
        <div
          id="site-directory-results"
          className="rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-12 text-center sm:py-16"
        >
          <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <SearchX className="size-5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold tracking-[-0.01em] text-foreground">
            {emptyTitle}
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Try another word or choose a different category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
