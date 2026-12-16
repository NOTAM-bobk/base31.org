import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, Trophy } from "lucide-react";
import Aurora from "@/components/aurora";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { categories, categoryGroups, getCategoryForSite } from "@/data/categories";
import { rankSites, type DirectorySite } from "@/data/rank";
import { useAllSites, useDirectory } from "@/lib/directory-store";
import { avatarProxyUrl } from "@/lib/image-proxy";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const trustedAvatars = ["Kai", "Nora", "Sana"];

const promisingDirectoryUrls = [
  "https://cargames.si/",
  "https://freeonlinegames.si/",
  "https://brainrotgaming.com/",
  "https://solanabulls.com/",
  "https://codemodshub.com/",
  "https://minigolfspots.com/",
];

const heroContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

function pickSitesByUrl(allSites: DirectorySite[], urls: string[]) {
  const byUrl = new Map(allSites.map((site) => [site.url, site]));
  return urls.flatMap((url) => {
    const site = byUrl.get(url);
    return site ? [site] : [];
  });
}

function HeroAvatar({ seed }: { seed: string }) {
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  // Catch images that failed before hydration attached the error handler.
  useEffect(() => {
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-full border-2 border-card bg-muted text-[11px] font-medium text-muted-foreground"
      >
        {seed.charAt(0)}
      </span>
    );
  }

  return (
    <img
      ref={imageRef}
      src={avatarProxyUrl(seed)}
      alt=""
      width={32}
      height={32}
      loading="eager"
      decoding="async"
      className="image-fade-in size-8 rounded-full border-2 border-card bg-muted object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="font-display text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[2.35rem]">
        {title}
      </h2>
      {children}
    </div>
  );
}

/**
 * Scroll reveal that always triggers for sections of any height (including
 * sections taller than the viewport on mobile). `amount: "some"` fires as soon
 * as any part of the section enters the viewport.
 */
function RevealSection({
  children,
  className,
  id,
  ariaLabel,
  ariaLabelledBy,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  delay?: number;
}) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return (
      <section
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={className}
      >
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px -48px 0px" }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.section>
  );
}

function SiteCarousel({ sites: carouselSites }: { sites: DirectorySite[] }) {
  return (
    <ul className="-mx-6 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 pt-1 [contain:paint] [scrollbar-width:none] sm:-mx-10 sm:scroll-px-10 sm:px-10 [&::-webkit-scrollbar]:hidden">
      {carouselSites.map((site) => (
        <li key={site.url} className="w-[19rem] shrink-0 snap-start sm:w-[21rem]">
          <SiteCard site={site} />
        </li>
      ))}
    </ul>
  );
}

function SiteRow({
  title,
  sites: rowSites,
  note,
}: {
  title: string;
  sites: DirectorySite[];
  note?: string;
}) {
  return (
    <RevealSection ariaLabel={title} className="border-t border-border py-8 sm:py-10">
      <SectionHeading title={title}>
        {note ? (
          <span className="hidden text-xs text-muted-foreground sm:inline">{note}</span>
        ) : null}
      </SectionHeading>
      <SiteCarousel sites={rowSites} />
    </RevealSection>
  );
}

function NewAndNoteworthy({ sites: rowSites }: { sites: DirectorySite[] }) {
  return (
    <RevealSection
      id="new-and-noteworthy"
      ariaLabel="New, and noteworthy"
      className="scroll-mt-24 border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="New, and noteworthy">
        <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
          Just landed
        </span>
      </SectionHeading>
      <SiteCarousel sites={rowSites} />
    </RevealSection>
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
    <RevealSection
      id="browse-categories"
      ariaLabelledBy="categories-heading"
      className="scroll-mt-24 border-t border-border py-10 sm:py-14"
    >
      <div className="mb-7 flex items-center justify-between gap-3 sm:mb-8 sm:gap-4">
        <h2
          id="categories-heading"
          className="font-display text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[2.35rem]"
        >
          Categories
        </h2>
        <button
          type="button"
          onClick={onOpenCategories}
          className="group inline-flex shrink-0 items-center gap-0.5 rounded-full text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:text-sm"
        >
          All categories
          <ChevronRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      </div>
      <div className="grid gap-x-8 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
        {categoryGroups.map((group) => (
          <div key={group}>
            <h3 className="mb-3 text-[13px] font-medium text-muted-foreground">{group}</h3>
            <ul className="space-y-0.5">
              {categories
                .filter((category) => category.group === group)
                .map((category) => {
                  const Icon = categoryVisuals[category.slug].icon;
                  return (
                    <li key={category.slug}>
                      <Link
                        to="/categories/$slug"
                        params={{ slug: category.slug }}
                        className="group -mx-2 flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${categoryVisuals[category.slug].tileClass}`}
                        >
                          <Icon
                            className={`size-3.5 shrink-0 ${categoryVisuals[category.slug].iconClass}`}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground/90">
                          {category.name}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {counts[category.slug] ?? 0}
                        </span>
                        <ChevronRight
                          className="size-3.5 shrink-0 text-muted-foreground/40 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </RevealSection>
  );
}

function PromisingDirectories({ sites: rowSites }: { sites: DirectorySite[] }) {
  return (
    <RevealSection
      id="promising-directories"
      ariaLabel="Promising directories"
      className="scroll-mt-24 border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="Promising directories" />
      <SiteCarousel sites={rowSites} />
    </RevealSection>
  );
}

function TopToday({
  sites: rowSites,
  status,
}: {
  sites: (DirectorySite & { voteCount: number })[];
  status: "loading" | "ready" | "error";
}) {
  const hasVotes = rowSites.some((site) => site.voteCount > 0);
  if (hasVotes) {
    return <SiteRow title="Top today" sites={rowSites} note="Votes decide the order" />;
  }

  return (
    <section aria-label="Top today" className="border-t border-border py-8 sm:py-10">
      <SectionHeading title="Top today">
        <span className="text-xs text-muted-foreground">Votes decide the order</span>
      </SectionHeading>
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Trophy className="size-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {status === "loading"
                ? "Loading live votes…"
                : status === "error"
                  ? "Live votes are unavailable right now."
                  : "No votes yet"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {status === "ready"
                ? "Open Rank and back a site you want more people to find."
                : status === "loading"
                  ? "The leaderboard updates as soon as totals arrive."
                  : "The leaderboard will return when the shared vote service is back."}
            </p>
          </div>
        </div>
        {status === "ready" ? (
          <Link
            to="/"
            search={{ tab: 1 }}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Open Rank
          </Link>
        ) : null}
      </div>
    </section>
  );
}

function AllSites({ sites: allSites }: { sites: DirectorySite[] }) {
  // No scroll-reveal here: this grid is taller than the viewport on mobile.
  // Keeping it always visible avoids a reveal threshold that can never fire.
  return (
    <section
      id="all-sites"
      aria-label="All sites"
      className="scroll-mt-24 border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="All sites">
        <span className="text-xs text-muted-foreground">{allSites.length} sites</span>
      </SectionHeading>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {allSites.map((site) => (
          <SiteCard key={site.url} site={site} />
        ))}
      </div>
    </section>
  );
}

export function DiscoverContent({ onOpenCategories }: { onOpenCategories: () => void }) {
  const reducedMotion = useReducedMotion();
  const allSites = useAllSites();
  const { votedUrls, votes, status } = useDirectory();

  const newestSites = allSites.slice(0, 6);
  const recentlyReleasedSites = allSites.slice(6, 12);

  const topTodaySites = useMemo(
    () =>
      rankSites(allSites, votes, votedUrls)
        .slice(0, 3)
        .map((entry) => ({ ...entry.site, voteCount: entry.votes })),
    [allSites, votedUrls, votes],
  );
  const promisingDirectorySites = useMemo(
    () => pickSitesByUrl(allSites, promisingDirectoryUrls),
    [allSites],
  );
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const site of allSites) {
      const slug = getCategoryForSite(site)?.slug;
      if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
    }
    return counts;
  }, [allSites]);

  const heroMotion = reducedMotion
    ? {}
    : { variants: heroContainer, initial: "hidden" as const, animate: "show" as const };
  const heroItemMotion = reducedMotion ? {} : { variants: heroItem };
  const sectionsMotion = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.7, delay: 0.35, ease: EASE },
      };

  return (
    <>
      <motion.header
        {...heroMotion}
        className="relative isolate flex min-h-[500px] w-full flex-col items-center justify-center gap-6 overflow-hidden pb-16 pt-28 text-center sm:min-h-[560px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute inset-0 opacity-60 dark:opacity-75">
            <Aurora
              colorStops={["#5227FF", "#7cff67", "#5227FF"]}
              amplitude={1}
              blend={0.5}
              height={0.45}
              speed={1.4}
              glow={0.8}
            />
          </div>
          {!reducedMotion ? (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -left-1/4 top-1/4 size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(82,39,255,0.22),transparent_60%)] blur-3xl"
              animate={{ x: [0, 60, -40, 0], y: [0, -30, 40, 0], scale: [1, 1.08, 0.96, 1] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : null}
          <div className="absolute inset-0 [background-image:radial-gradient(circle,var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_45%,#000_10%,transparent_78%)] opacity-70" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background" />
        </div>

        <motion.div
          {...heroItemMotion}
          className="inline-flex items-center gap-3 rounded-full border border-border bg-card/80 py-1 pl-1.5 pr-4 shadow-sm backdrop-blur-sm"
        >
          <div className="flex -space-x-2">
            {trustedAvatars.map((seed) => (
              <HeroAvatar key={seed} seed={seed} />
            ))}
          </div>
          <span className="text-xs font-medium text-foreground/80 sm:text-sm">
            {allSites.length} hand-picked sites
          </span>
        </motion.div>

        <motion.h1
          {...heroItemMotion}
          className="text-balance px-6 font-display text-[2.85rem] font-semibold leading-[0.95] tracking-[-0.05em] text-foreground min-[420px]:text-6xl sm:text-7xl lg:text-[5.4rem]"
        >
          Find the Undiscovered
        </motion.h1>

        <motion.div {...heroItemMotion} className="flex flex-col items-center gap-5 px-6">
          <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">
            A hand-picked index of fresh corners of the web. Find something new, or put your own
            site on the map.
          </p>
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <Link
              to="/submit"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-95 sm:text-[15px]"
            >
              Submit your site
              <ArrowUpRight
                className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
            <a
              href="#all-sites"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card/70 px-6 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-[15px]"
            >
              Browse all sites
            </a>
          </div>
        </motion.div>
      </motion.header>

      <main className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
        <motion.div {...sectionsMotion}>
          <NewAndNoteworthy sites={newestSites} />
          <TopToday sites={topTodaySites} status={status} />
          <SiteRow title="Recently released" sites={recentlyReleasedSites} />
          <Categories counts={categoryCounts} onOpenCategories={onOpenCategories} />
          <PromisingDirectories sites={promisingDirectorySites} />
          <AllSites sites={allSites} />
        </motion.div>
      </main>
    </>
  );
}
