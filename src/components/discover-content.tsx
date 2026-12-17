import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Check, ChevronRight } from "lucide-react";
import Aurora from "@/components/aurora";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { SiteDirectory } from "@/components/site-directory";
import { SwipeCarousel } from "@/components/swipe-carousel";
import {
  categories,
  categoryGroups,
  getCategoriesForSite,
  type CategoryGroup,
} from "@/data/categories";
import { rankSites, type DirectorySite } from "@/data/rank";
import { useAllSites, useDirectory } from "@/lib/directory-store";
import { avatarProxyUrl } from "@/lib/image-proxy";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const trustedAvatars = ["Kai", "Nora", "Sana"];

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

function SiteCarousel({ label, sites: carouselSites }: { label: string; sites: DirectorySite[] }) {
  return (
    <SwipeCarousel
      label={label}
      items={carouselSites}
      getKey={(site) => site.url}
      slideClassName="w-[78vw] max-w-[19rem] sm:w-[21rem]"
      renderItem={(site) => <SiteCard site={site} />}
    />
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
      <SiteCarousel label={title} sites={rowSites} />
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
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          Just landed
        </span>
      </SectionHeading>
      <SiteCarousel label="New, and noteworthy" sites={rowSites} />
    </RevealSection>
  );
}

function TopTenItem({ site, rank }: { site: DirectorySite; rank: number }) {
  return (
    <div className="flex h-full items-end">
      <span className="sr-only">Rank {rank}:</span>
      <span
        aria-hidden="true"
        style={{
          WebkitTextStroke: "1.5px var(--color-foreground)",
          color: "var(--color-card)",
        }}
        className="pointer-events-none relative z-10 mr-1.5 select-none font-display text-[4.75rem] font-extrabold leading-[0.72] tracking-[-0.09em] tabular-nums sm:mr-2.5 sm:text-[6.75rem]"
      >
        {rank}
      </span>
      <div className="h-full w-[17.5rem] sm:w-[17.25rem]">
        <SiteCard site={site} />
      </div>
    </div>
  );
}

function TopTen({ sites: rowSites }: { sites: DirectorySite[] }) {
  return (
    <RevealSection
      id="top-ten"
      ariaLabel="Top 10 today"
      className="scroll-mt-24 border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="Top 10 today">
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Votes decide the order
          </span>
          <Link
            to="/"
            search={{ tab: 1 }}
            className="group inline-flex items-center gap-0.5 rounded-full text-[13px] font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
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
        slideClassName="w-auto"
        renderItem={(site, index) => <TopTenItem site={site} rank={index + 1} />}
      />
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
      className="scroll-mt-24 border-t border-border py-10 sm:py-12"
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
          className="group inline-flex shrink-0 items-center gap-0.5 rounded-full text-[13px] text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-sm"
        >
          All categories
          <ChevronRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </button>
      </div>
      <p className="-mt-4 mb-4 text-xs text-muted-foreground md:hidden">
        Swipe sideways to see all category groups
      </p>
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-x-10 md:gap-y-8 md:overflow-visible md:px-0 md:pb-0">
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
              className="w-[82vw] max-w-[21rem] shrink-0 snap-start rounded-2xl border border-border bg-card p-4 md:w-auto md:max-w-none md:rounded-none md:border-0 md:bg-transparent md:p-0"
            >
              <div className="flex items-baseline justify-between border-b border-border pb-2.5">
                <h3 className="text-sm font-semibold text-foreground">{group}</h3>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {groupCount} listings
                </span>
              </div>
              <ul>
                {groupCategories.map((category) => {
                  const visual = categoryVisuals[category.slug];
                  const Icon = visual.icon;
                  return (
                    <li key={category.slug} className="border-b border-border/60 last:border-b-0">
                      <Link
                        to="/categories/$slug"
                        params={{ slug: category.slug }}
                        className="group flex items-center gap-3 rounded-sm py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Icon
                          className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand"
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate font-medium text-foreground transition-colors group-hover:text-brand">
                          {category.name}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {counts[category.slug] ?? 0}
                        </span>
                        <ChevronRight
                          className="size-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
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
      <SiteCarousel label="Promising directories" sites={rowSites} />
    </RevealSection>
  );
}

export function DiscoverContent({
  onOpenCategories,
  searchRequest = 0,
}: {
  onOpenCategories: () => void;
  searchRequest?: number;
}) {
  const reducedMotion = useReducedMotion();
  const allSites = useAllSites();
  const { votedUrls, votes } = useDirectory();

  const newestSites = allSites.slice(0, 6);
  const recentlyReleasedSites = allSites.slice(6, 12);

  const topTenSites = useMemo(
    () =>
      rankSites(allSites, votes, votedUrls)
        .slice(0, 10)
        .map((entry) => entry.site),
    [allSites, votedUrls, votes],
  );
  const promisingDirectorySites = useMemo(
    () => pickSitesByUrl(allSites, promisingDirectoryUrls),
    [allSites],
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
        className="relative isolate flex min-h-[460px] w-full flex-col items-center justify-center gap-6 overflow-hidden pb-12 pt-24 text-center sm:min-h-[560px] sm:pb-16 sm:pt-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute inset-0 opacity-55 dark:opacity-60">
            <Aurora
              colorStops={["#DC2626", "#FDBA74", "#DC2626"]}
              amplitude={1}
              blend={0.5}
              height={0.45}
              speed={1.4}
              glow={0.7}
            />
          </div>
          {!reducedMotion ? (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -left-1/4 top-1/4 size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.16),transparent_60%)] blur-3xl"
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
            Trusted by thousands
          </span>
        </motion.div>

        <motion.h1
          {...heroItemMotion}
          className="text-balance px-6 font-display text-[2.85rem] font-semibold leading-[0.95] tracking-[-0.05em] text-foreground min-[420px]:text-6xl sm:text-7xl lg:text-[5.4rem]"
        >
          Find the Undiscovered
        </motion.h1>

        <motion.div {...heroItemMotion} className="flex flex-col items-center gap-5 px-5 sm:px-6">
          <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">
            A hand-picked index of fresh corners of the web. Find something new, or put your own
            site on the map.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Link
              to="/submit"
              className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-95 sm:text-[15px]"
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
        </motion.div>
      </motion.header>

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-10">
        <motion.div {...sectionsMotion}>
          <NewAndNoteworthy sites={newestSites} />
          <TopTen sites={topTenSites} />
          <SiteRow title="Recently released" sites={recentlyReleasedSites} />
          <Categories counts={categoryCounts} onOpenCategories={onOpenCategories} />
          <PromisingDirectories sites={promisingDirectorySites} />
          {/* No scroll-reveal here: this grid is taller than the viewport on mobile. */}
          <SiteDirectory sites={allSites} searchRequest={searchRequest} />
        </motion.div>
      </main>
    </>
  );
}
