import { ChevronDown, Search, SearchX, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { SiteCard } from "@/components/site-card";
import { SketchSquiggle } from "@/components/sketch-marks";
import { categories, getCategoriesForSite, type CategorySlug } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { filterDirectorySites, type DirectoryCategoryFilter } from "@/lib/directory-filter";
import { cn } from "@/lib/utils";

const CHIP_BASE =
  "inline-flex h-8 items-center gap-1 rounded-full border-[1.5px] px-3 text-xs font-medium transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const CHIP_ACTIVE = "border-foreground bg-foreground text-background shadow-[0_2px_0_var(--brand)]";
const CHIP_INACTIVE =
  "border-foreground/20 bg-card text-foreground/85 hover:border-foreground/70 hover:bg-brand-soft hover:text-brand";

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
      className="sketch-rule scroll-mt-24 py-7 sm:py-8"
    >
      <div className="mb-4 flex flex-wrap items-end gap-x-3 gap-y-1">
        <div className="min-w-0">
          <h2
            id="all-sites-heading"
            className="font-display text-[1.5rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[1.85rem]"
          >
            All sites
          </h2>
          <SketchSquiggle className="mt-2 w-12 text-brand" />
        </div>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Search the full directory or narrow it by category.
        </p>
      </div>

      <div
        role="search"
        aria-label="Search all sites"
        className="sketch-panel rounded-xl bg-card p-3"
      >
        <div className="relative">
          <label htmlFor="site-directory-search" className="sr-only">
            Search sites
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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
            className="sketch-field h-11 w-full rounded-xl border bg-background pl-10 pr-10 text-base font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground/75 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={clearSearch}
              className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="mt-2.5">
          <div
            role="group"
            aria-label="Filter by category"
            className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          >
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={cn(
                CHIP_BASE,
                "shrink-0 snap-start",
                category === "all" ? CHIP_ACTIVE : CHIP_INACTIVE,
              )}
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
                  className={cn(
                    CHIP_BASE,
                    "shrink-0 snap-start",
                    active ? CHIP_ACTIVE : CHIP_INACTIVE,
                  )}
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
          <p className="mt-1.5 px-0.5 text-[11px] text-muted-foreground sm:hidden">
            Swipe sideways for more categories
          </p>
        </div>
      </div>

      <div className="mb-3 mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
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
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {visibleSites.map((site) => (
              <SiteCard key={site.url} site={site} />
            ))}
          </div>
          {remainingSites > 0 ? (
            <div className="mt-6 flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => setVisibleLimit((current) => current + LOAD_MORE_STEP)}
                className="sketch-btn sketch-btn-paper inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
          className="rounded-2xl border-2 border-dashed border-foreground/20 bg-card px-5 py-10 text-center sm:py-12"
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
            className="sketch-btn sketch-btn-ink mt-5 inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
