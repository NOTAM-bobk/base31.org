import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, ChevronRight, Clock } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { SiteDirectory } from "@/components/site-directory";
import { SiteFavicon } from "@/components/site-favicon";
import { SwipeCarousel } from "@/components/swipe-carousel";
import { blogPosts, formatBlogDate, type BlogPost } from "@/data/blog";
import {
  categories,
  categoryGroups,
  getCategoriesForSite,
  type CategoryGroup,
  type CategorySlug,
} from "@/data/categories";
import { LEGAL_CONTACT_EMAIL } from "@/data/legal";
import { rankSites, type DirectorySite } from "@/data/rank";
import { sponsorSpots } from "@/data/sponsors";
import { useAllSites, useDirectory } from "@/lib/directory-store";
import { siteHost } from "@/lib/site-url";
import { cn } from "@/lib/utils";

const submissionPerks = [
  "Optional: get a free DR backlink badge",
  "Submit in seconds",
  "Be listed here forever",
] as const;

const promisingDirectoryUrls = [
  "https://cargames.si/",
  "https://freeonlinegames.si/",
  "https://brainrotgaming.com/",
  "https://solanabulls.com/",
  "https://codemodshub.com/",
  "https://minigolfspots.com/",
];

const PLAY_CATEGORY_SLUGS = new Set<CategorySlug>(
  categories.filter((category) => category.group === "Play").map((category) => category.slug),
);
const CREATE_CATEGORY_SLUGS = new Set<CategorySlug>(
  categories.filter((category) => category.group === "Create").map((category) => category.slug),
);

const CAROUSEL_SLIDE =
  "w-[76vw] max-w-[16rem] sm:w-[calc((100%-0.75rem)/2)] sm:max-w-none md:w-[calc((100%-1.5rem)/3)] lg:w-[calc((100%-2.25rem)/4)] xl:w-[calc((100%-3rem)/5)]";
const TOP_TEN_SLIDE =
  "w-[76vw] max-w-[16rem] sm:w-[calc((100%-0.75rem)/2)] sm:max-w-none md:w-[calc((100%-1.5rem)/3)] lg:w-[calc((100%-1.5rem)/3)] xl:w-[calc((100%-2.25rem)/4)]";

function pickSitesByUrl(allSites: DirectorySite[], urls: string[]) {
  const byUrl = new Map(allSites.map((site) => [site.url, site]));
  return urls.flatMap((url) => {
    const site = byUrl.get(url);
    return site ? [site] : [];
  });
}

function pickSitesInGroups(
  allSites: readonly DirectorySite[],
  groupSlugs: Set<CategorySlug>,
  limit: number,
) {
  return allSites
    .filter((site) => getCategoriesForSite(site).some((category) => groupSlugs.has(category.slug)))
    .slice(0, limit);
}

function SectionHeading({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <h2
        id={id}
        className="font-display text-[1.5rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[1.85rem]"
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

function SiteCarousel({ label, sites: carouselSites }: { label: string; sites: DirectorySite[] }) {
  return (
    <SwipeCarousel
      label={label}
      items={carouselSites}
      getKey={(site) => site.url}
      slideClassName={CAROUSEL_SLIDE}
      renderItem={(site) => <SiteCard site={site} />}
    />
  );
}

function SiteRow({ title, sites: rowSites }: { title: string; sites: DirectorySite[] }) {
  return (
    <section aria-label={title} className="border-t border-border py-7 sm:py-8">
      <SectionHeading title={title} />
      <SiteCarousel label={title} sites={rowSites} />
    </section>
  );
}

function NewAndNoteworthy({ sites: rowSites }: { sites: DirectorySite[] }) {
  return (
    <section
      id="new-and-noteworthy"
      aria-label="New, and noteworthy"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading title="New, and noteworthy" />
      <SiteCarousel label="New, and noteworthy" sites={rowSites} />
    </section>
  );
}

function RankNumeral({ rank }: { rank: number }) {
  const label = String(rank).padStart(2, "0");
  return (
    <span
      aria-hidden="true"
      className="relative inline-block select-none font-display text-[2.75rem] font-extrabold leading-none tracking-[-0.09em] tabular-nums sm:text-[3.25rem]"
    >
      <span
        className={cn(
          "absolute left-[3px] top-[3px]",
          rank === 1 ? "text-foreground" : "text-brand",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "relative transition-colors duration-200",
          rank === 1
            ? "text-brand"
            : "text-transparent [-webkit-text-stroke:2px_var(--foreground)] group-hover:text-foreground",
        )}
      >
        {label}
      </span>
    </span>
  );
}

function TopTenItem({ site, rank }: { site: DirectorySite; rank: number }) {
  return (
    <div className="group flex h-full flex-col">
      <span className="sr-only">Rank {rank}:</span>
      <div className="mb-1.5 flex items-baseline gap-2.5">
        <RankNumeral rank={rank} />
        <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-border" />
      </div>
      <div className="min-w-0 flex-1">
        <SiteCard site={site} />
      </div>
    </div>
  );
}

function TopTen({ sites: rowSites }: { sites: DirectorySite[] }) {
  return (
    <section
      id="top-ten"
      aria-label="Top 10 today"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading title="Top 10 today">
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Votes decide the order
          </span>
          <Link
            to="/"
            search={{ tab: 1 }}
            className="group inline-flex items-center gap-0.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
          >
            Open Rank
            <ChevronRight
              className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </Link>
        </div>
      </SectionHeading>
      <SwipeCarousel
        label="Top 10 today"
        items={rowSites}
        getKey={(site) => site.url}
        slideClassName={TOP_TEN_SLIDE}
        renderItem={(site, index) => <TopTenItem site={site} rank={index + 1} />}
      />
    </section>
  );
}

function Categories({
  counts,
  onOpenCategories,
}: {
  counts: Record<string, number>;
  onOpenCategories: () => void;
}) {
  return (
    <section
      id="browse-categories"
      aria-labelledby="categories-heading"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading id="categories-heading" title="Categories">
        <button
          type="button"
          onClick={onOpenCategories}
          className="group inline-flex shrink-0 items-center gap-0.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
        >
          All categories
          <ChevronRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>
      </SectionHeading>
      <p className="-mt-2 mb-3 text-xs text-muted-foreground md:hidden">
        Swipe sideways to see all category groups
      </p>
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-5 pb-1.5 md:mx-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-6 md:overflow-visible md:px-0 md:pb-0">
        {categoryGroups.map((group: CategoryGroup) => {
          const groupCategories = categories.filter((category) => category.group === group);
          const groupCount = groupCategories.reduce(
            (sum, category) => sum + (counts[category.slug] ?? 0),
            0,
          );
          return (
            <section
              key={group}
              aria-label={group}
              className="w-[78vw] max-w-[18rem] shrink-0 snap-start rounded-xl border border-border bg-card p-3.5 md:w-auto md:max-w-none md:rounded-none md:border-0 md:bg-transparent md:p-0"
            >
              <div className="flex items-baseline justify-between border-b border-border pb-2">
                <h3 className="text-[13px] font-semibold text-foreground">{group}</h3>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {groupCount} listings
                </span>
              </div>
              <ul>
                {groupCategories.map((category) => {
                  const visual = categoryVisuals[category.slug];
                  const Icon = visual.icon;
                  return (
                    <li key={category.slug} className="border-b border-border/60 last:border-0">
                      <Link
                        to="/categories/$slug"
                        params={{ slug: category.slug }}
                        className="group flex items-center gap-2.5 rounded-sm py-2 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Icon
                          className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate font-medium text-foreground/90 transition-colors group-hover:text-brand">
                          {category.name}
                        </span>
                        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                          {counts[category.slug] ?? 0}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function PromisingDirectories({ sites: rowSites }: { sites: DirectorySite[] }) {
  return (
    <section
      id="promising-directories"
      aria-label="Promising directories"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading title="Promising directories" />
      <SiteCarousel label="Promising directories" sites={rowSites} />
    </section>
  );
}

export function SponsorSpot() {
  const sponsor = sponsorSpots[0];

  return (
    <section
      id="sponsor-spot"
      aria-labelledby="sponsor-spot-heading"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-brand-soft blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-brand"
        />
        <div className="flex flex-col gap-6 pl-1 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
              Sponsor spot
            </p>
            {sponsor ? (
              <>
                <h2
                  id="sponsor-spot-heading"
                  className="mt-3 font-display text-[1.75rem] font-semibold leading-[1.02] tracking-[-0.04em] text-foreground sm:text-[2.15rem]"
                >
                  {sponsor.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {sponsor.tagline}
                </p>
              </>
            ) : (
              <>
                <h2
                  id="sponsor-spot-heading"
                  className="mt-3 text-balance font-display text-[1.75rem] font-semibold leading-[1.02] tracking-[-0.04em] text-foreground sm:text-[2.15rem]"
                >
                  Put your project in front of people who love finding new sites.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  One sponsor sits here, clearly labeled and kept separate from the hand-picked
                  listings and the Rank order.
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2.5 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
            {sponsor ? (
              <a
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-95"
              >
                {sponsor.ctaLabel ?? `Visit ${sponsor.name}`}
                <ArrowUpRight
                  className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </a>
            ) : (
              <>
                <a
                  href={`mailto:${LEGAL_CONTACT_EMAIL}?subject=${encodeURIComponent("Sponsor spot on base31.org")}`}
                  className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-95"
                >
                  Ask about this spot
                  <ArrowUpRight
                    className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </a>
                <span className="text-xs text-muted-foreground sm:pl-1 lg:pl-0 lg:text-center">
                  {LEGAL_CONTACT_EMAIL}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function PlayInBrowser({ sites: rowSites }: { sites: DirectorySite[] }) {
  if (rowSites.length < 2) return null;
  return (
    <section
      id="play-in-your-browser"
      aria-label="Play in your browser"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading title="Play in your browser">
        <Link
          to="/"
          search={{ tab: 3 }}
          className="group inline-flex shrink-0 items-center gap-0.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
        >
          Open Games
          <ChevronRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </Link>
      </SectionHeading>
      <SiteCarousel label="Play in your browser" sites={rowSites} />
    </section>
  );
}

function ToolsForMakers({
  sites: rowSites,
  onOpenCategories,
}: {
  sites: DirectorySite[];
  onOpenCategories: () => void;
}) {
  if (rowSites.length < 2) return null;
  return (
    <section
      id="tools-for-makers"
      aria-label="Tools for makers"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading title="Tools for makers">
        <button
          type="button"
          onClick={onOpenCategories}
          className="group inline-flex shrink-0 items-center gap-0.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
        >
          Browse categories
          <ChevronRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>
      </SectionHeading>
      <SiteCarousel label="Tools for makers" sites={rowSites} />
    </section>
  );
}

function FromTheBlog({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;
  return (
    <section
      id="from-the-blog"
      aria-label="From the blog"
      className="scroll-mt-24 border-t border-border py-7 sm:py-8"
    >
      <SectionHeading title="From the blog">
        <Link
          to="/blog"
          className="group inline-flex shrink-0 items-center gap-0.5 rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
        >
          All posts
          <ChevronRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </Link>
      </SectionHeading>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            to="/blog/$slug"
            params={{ slug: post.slug }}
            className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-[border-color,box-shadow] duration-200 ease-out hover:border-foreground/20 hover:shadow-[0_10px_24px_-20px_rgba(28,25,23,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:shadow-none dark:hover:shadow-none"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
              <span className="size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
              {post.topic}
            </span>
            <h3 className="mt-2.5 line-clamp-2 text-sm font-semibold leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-brand">
              {post.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {post.excerpt}
            </p>
            <span className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" strokeWidth={1.9} aria-hidden="true" />
                {post.readingMinutes} min read
              </span>
              <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function DiscoverContent({
  onOpenCategories,
  searchRequest = 0,
}: {
  onOpenCategories: () => void;
  searchRequest?: number;
}) {
  const allSites = useAllSites();
  const { votedUrls, votes } = useDirectory();

  const newestSites = allSites.slice(0, 6);
  const recentlyReleasedSites = allSites.slice(6, 12);

  const topRanked = useMemo(
    () => rankSites(allSites, votes, votedUrls).slice(0, 10),
    [allSites, votedUrls, votes],
  );
  const topTenSites = useMemo(() => topRanked.map((entry) => entry.site), [topRanked]);
  const promisingDirectorySites = useMemo(
    () => pickSitesByUrl(allSites, promisingDirectoryUrls),
    [allSites],
  );
  const playSites = useMemo(() => pickSitesInGroups(allSites, PLAY_CATEGORY_SLUGS, 12), [allSites]);
  const makerSites = useMemo(
    () => pickSitesInGroups(allSites, CREATE_CATEGORY_SLUGS, 12),
    [allSites],
  );
  const latestPosts = useMemo(
    () => [...blogPosts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4),
    [],
  );
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const site of allSites) {
      for (const category of getCategoriesForSite(site)) {
        counts[category.slug] = (counts[category.slug] ?? 0) + 1;
      }
    }
    return counts;
  }, [allSites]);

  return (
    <>
      <header className="relative isolate w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="hero-glow" />
          <div className="hero-glow-grid" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background sm:h-28" />
        </div>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-24 sm:px-8 sm:pb-12 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-12">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-brand">A directory of the small web</p>
            <h1 className="mt-3 max-w-3xl text-balance font-display text-[2.65rem] font-semibold leading-[0.97] tracking-[-0.05em] text-foreground min-[420px]:text-[3.25rem] sm:text-6xl lg:text-[4.5rem]">
              Find the Undiscovered
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              A hand-picked index of fresh corners of the web. Find something new, or put your own
              site on the map.
            </p>
            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <Link
                to="/submit"
                className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-95"
              >
                Submit your site
                <ArrowUpRight
                  className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </Link>
              <ul
                aria-label="Submission benefits"
                className="flex flex-col items-start gap-1.5 text-left sm:border-l sm:border-border sm:pl-6"
              >
                {submissionPerks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-start gap-2 text-[13px] font-medium leading-5 text-muted-foreground"
                  >
                    <Check
                      className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2.8}
                      aria-hidden="true"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside
            aria-label="Top of the index"
            className="hidden border-l border-border pl-7 lg:block"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground">Top of the index</h2>
              <Link
                to="/"
                search={{ tab: 1 }}
                className="rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Full ranking
              </Link>
            </div>
            <ol className="mt-2">
              {topRanked.slice(0, 4).map((entry, index) => (
                <li key={entry.site.url} className="border-b border-border/70 last:border-b-0">
                  <a
                    href={entry.site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2.5 rounded-sm py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span
                      className={cn(
                        "w-4 shrink-0 text-right text-[11px] font-semibold tabular-nums",
                        index === 0 ? "text-brand" : "text-muted-foreground/70",
                      )}
                    >
                      {index + 1}
                    </span>
                    <SiteFavicon
                      name={entry.site.name}
                      url={entry.site.url}
                      className="size-8 rounded-lg border border-border/80 bg-white"
                      imageClassName="size-[18px] rounded-[3px]"
                      initialClassName="text-xs"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium leading-tight text-foreground transition-colors group-hover:text-brand">
                        {entry.site.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {siteHost(entry.site.url)}
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                      {entry.votes} {entry.votes === 1 ? "vote" : "votes"}
                    </span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-muted-foreground/50 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand motion-safe:transition-transform"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <NewAndNoteworthy sites={newestSites} />
        <TopTen sites={topTenSites} />
        <PlayInBrowser sites={playSites} />
        <SiteRow title="Recently released" sites={recentlyReleasedSites} />
        <ToolsForMakers sites={makerSites} onOpenCategories={onOpenCategories} />
        <Categories counts={categoryCounts} onOpenCategories={onOpenCategories} />
        <FromTheBlog posts={latestPosts} />
        <PromisingDirectories sites={promisingDirectorySites} />
        <SponsorSpot />
        <SiteDirectory sites={allSites} searchRequest={searchRequest} />
      </main>
    </>
  );
}
