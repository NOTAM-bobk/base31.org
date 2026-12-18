import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Minus,
  RotateCw,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteFavicon } from "@/components/site-favicon";
import { SketchSquiggle } from "@/components/sketch-marks";
import { VoteButton, type VoteChange } from "@/components/vote-button";
import { getCategoriesForSite } from "@/data/categories";
import { rankSites, type RankedSite } from "@/data/rank";
import {
  getDirectoryState,
  retryDirectory,
  useAllSites,
  useDirectory,
} from "@/lib/directory-store";
import {
  formatRankWeekRange,
  rankWeekIndexAt,
  selectWeekVotes,
  useCurrentRankWeek,
} from "@/lib/rank-weeks";
import { siteHost } from "@/lib/site-url";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const COLLAPSED_COUNT = 30;

function MovementBadge({ movement, periodLabel }: { movement: number; periodLabel: string }) {
  if (movement === 0) {
    return (
      <span
        className="inline-flex h-4 items-center justify-center text-muted-foreground/60"
        title={`No change from ${periodLabel}`}
      >
        <Minus className="size-3" strokeWidth={2.4} aria-hidden="true" />
        <span className="sr-only">No change from {periodLabel}</span>
      </span>
    );
  }

  const isUp = movement > 0;
  const Icon = isUp ? ArrowUp : ArrowDown;
  const places = `${Math.abs(movement)} ${Math.abs(movement) === 1 ? "place" : "places"}`;
  const description = isUp
    ? `${places} up from ${periodLabel}`
    : `${places} down from ${periodLabel}`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums",
        isUp ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400",
      )}
      title={description.charAt(0).toUpperCase() + description.slice(1)}
    >
      <Icon className="size-3" strokeWidth={2.6} aria-hidden="true" />
      {Math.abs(movement)}
      <span className="sr-only">{description}</span>
    </span>
  );
}

function ClosedWeekVotes({ votes, name }: { votes: number; name: string }) {
  return (
    <span
      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-foreground/40 bg-card px-2.5 text-xs font-semibold tabular-nums text-muted-foreground"
      title="Final total for this week"
    >
      <ArrowUp className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
      <span aria-hidden="true">{votes}</span>
      <span className="sr-only">
        {votes} {votes === 1 ? "vote" : "votes"} for {name}. Voting is closed for this week.
      </span>
    </span>
  );
}

function RankRow({
  entry,
  animateLayout,
  canVote,
  periodLabel,
  onVoteChange,
}: {
  entry: RankedSite;
  animateLayout: boolean;
  canVote: boolean;
  periodLabel: string;
  onVoteChange: (entry: RankedSite, change: VoteChange) => void;
}) {
  const { site, rank, voted, movement } = entry;
  const siteCategories = getCategoriesForSite(site);
  const category = siteCategories[0];
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const isPodium = rank <= 3;
  const host = siteHost(site.url);

  return (
    <motion.li
      layout={animateLayout ? "position" : false}
      transition={{ layout: { duration: 0.38, ease: EASE } }}
      className={cn(
        "sketch-panel group relative flex items-center gap-3 rounded-2xl bg-card p-3 sm:gap-4 sm:p-4",
        isPodium && "is-brand",
      )}
    >
      <div className="flex w-8 shrink-0 flex-col items-center gap-1 sm:w-10">
        <span
          className={cn(
            "font-display text-[1.65rem] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-3xl",
            isPodium ? "text-brand" : "text-foreground/80",
          )}
        >
          {rank}
        </span>
        <MovementBadge movement={movement} periodLabel={periodLabel} />
      </div>

      <SiteFavicon
        name={site.name}
        url={site.url}
        className="hidden size-11 rounded-[13px] border border-border bg-white transition-transform duration-200 motion-safe:group-hover:-rotate-3 sm:flex"
        imageClassName="size-6 rounded-[4px]"
        initialClassName={cn("text-lg", visual?.iconClass ?? "text-brand")}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-sm font-semibold tracking-[-0.015em] text-foreground sm:text-[15px]">
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm outline-none transition-colors hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {site.name}
            </a>
          </h2>
          <ExternalLink
            className="size-3 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground"
            aria-hidden="true"
          />
          {rank === 1 ? (
            <span className="hidden items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand md:inline-flex">
              <Trophy className="size-3" aria-hidden="true" />
              Leading
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {host || "base31.org"}
          {category ? (
            <>
              <span className="mx-1.5 text-muted-foreground/40" aria-hidden="true">
                /
              </span>
              {category.name}
              {siteCategories.length > 1 ? ` +${siteCategories.length - 1}` : ""}
            </>
          ) : null}
        </p>
        {site.description ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:line-clamp-1">
            {site.description}
          </p>
        ) : null}
      </div>

      {canVote ? (
        <VoteButton
          site={site}
          voteCount={entry.votes}
          className={cn(voted && "ring-2 ring-brand/15 ring-offset-1 ring-offset-card")}
          onVoteChange={(change) => onVoteChange(entry, change)}
        />
      ) : (
        <ClosedWeekVotes votes={entry.votes} name={site.name} />
      )}
    </motion.li>
  );
}

export function RankContent() {
  const reducedMotion = useReducedMotion();
  const allSites = useAllSites();
  const { weekVotedUrls, votes, weeklyVotes, status, error } = useDirectory();
  const [selectedWeek, setSelectedWeek] = useState(() => rankWeekIndexAt(Date.now()));
  const [showAll, setShowAll] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const currentWeek = useCurrentRankWeek();
  const lastCurrentWeek = useRef(currentWeek);
  useEffect(() => {
    if (lastCurrentWeek.current === currentWeek) return;
    const previous = lastCurrentWeek.current;
    lastCurrentWeek.current = currentWeek;
    // If the visitor was watching the live week, follow it into the new week.
    setSelectedWeek((selected) =>
      selected === previous ? currentWeek : Math.min(selected, currentWeek),
    );
  }, [currentWeek]);
  const week = Math.min(Math.max(0, selectedWeek), currentWeek);
  const isCurrentWeek = week === currentWeek;
  const totalWeeks = currentWeek + 1;
  const periodLabel = week === 0 ? "the starting order" : "the previous week";

  const weekVotes = useMemo(
    () => selectWeekVotes(weeklyVotes, votes, week, currentWeek),
    [weeklyVotes, votes, week, currentWeek],
  );
  const previousVotes = useMemo(
    () => (week > 0 ? selectWeekVotes(weeklyVotes, votes, week - 1, currentWeek) : {}),
    [weeklyVotes, votes, week, currentWeek],
  );

  const ranked = useMemo(() => {
    const current = rankSites(allSites, weekVotes, weekVotedUrls);
    if (week === 0) return current;
    const previous = rankSites(allSites, previousVotes);
    const previousPositions = new Map(previous.map((entry) => [entry.site.url, entry.rank]));
    return current.map((entry) => {
      const previousRank = previousPositions.get(entry.site.url) ?? entry.rank;
      return { ...entry, baseRank: previousRank, movement: previousRank - entry.rank };
    });
  }, [allSites, weekVotes, weekVotedUrls, week, previousVotes]);

  const weekVoteTotal = useMemo(
    () => Object.values(weekVotes).reduce((sum, count) => sum + count, 0),
    [weekVotes],
  );
  const visible = showAll ? ranked : ranked.slice(0, COLLAPSED_COUNT);
  const topSite = ranked[0];

  const changeWeek = (next: number) => {
    setSelectedWeek(Math.max(0, Math.min(currentWeek, next)));
  };

  const handleVoteChange = (entry: RankedSite, change: VoteChange) => {
    const current = getDirectoryState();
    const currentVotes = selectWeekVotes(
      current.weeklyVotes,
      current.votes,
      currentWeek,
      currentWeek,
    );
    const next = rankSites(allSites, currentVotes, current.weekVotedUrls).find(
      (item) => item.site.url === entry.site.url,
    );
    if (!next) return;
    const voteLabel = next.votes === 1 ? "vote" : "votes";
    setAnnouncement(
      change.voted
        ? `Voted for ${change.name}. Now number ${next.rank} with ${next.votes} ${voteLabel}.`
        : `Removed your vote for ${change.name}. Now number ${next.rank} with ${next.votes} ${voteLabel}.`,
    );
  };

  return (
    <main className="mx-auto max-w-4xl px-6 pb-16 sm:px-10">
      <header className="pb-8 pt-28 sm:pt-32">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
              Rank
            </h1>
            <SketchSquiggle className="mt-4 h-3 w-32 text-brand" />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              The sites people keep coming back to, ranked in 7-day windows since launch. Vote for
              your favorites — this week&apos;s board moves the moment you do.
            </p>
          </div>

          {topSite ? (
            <div className="sketch-panel hidden shrink-0 items-center gap-3 rounded-2xl bg-card px-4 py-3 sm:flex">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Trophy className="size-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">
                  {isCurrentWeek ? "Leading this week" : `Top in week ${week + 1}`}
                </p>
                <p className="max-w-40 truncate text-sm font-semibold text-foreground">
                  {topSite.site.name}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {status === "error" ? (
        <div
          role="alert"
          className="mb-5 flex flex-col items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 text-sm text-amber-800 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2">
            <Info className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            {error ?? "Live votes are unavailable right now."}
          </span>
          <button
            type="button"
            onClick={() => void retryDirectory()}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-amber-600/30 bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <RotateCw className="size-3.5" strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : null}

      <section
        aria-label="Week selector"
        className="sketch-panel mb-5 flex items-center justify-between gap-3 rounded-2xl bg-card p-2.5 sm:p-3"
      >
        <button
          type="button"
          aria-label="Previous week"
          disabled={week <= 0}
          onClick={() => changeWeek(week - 1)}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-foreground/70 bg-card text-foreground shadow-[0_2px_0_var(--sketch-shadow)] transition-[transform,box-shadow,border-color,background-color,color] duration-150 motion-safe:hover:-translate-y-0.5 hover:border-foreground hover:bg-brand-soft hover:text-brand hover:shadow-[0_3px_0_var(--sketch-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:border-foreground/70 disabled:hover:bg-card disabled:hover:text-foreground"
        >
          <ChevronLeft className="size-5" strokeWidth={2.2} aria-hidden="true" />
        </button>

        <div className="min-w-0 text-center" aria-live="polite">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <p className="font-display text-xl font-semibold leading-none tracking-[-0.03em] text-foreground">
              Week {week + 1}
            </p>
            {isCurrentWeek ? (
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                This week
              </span>
            ) : (
              <span className="text-[11px] font-medium text-muted-foreground">of {totalWeeks}</span>
            )}
          </div>
          <p
            className="mt-1.5 truncate text-xs tabular-nums text-muted-foreground"
            title="Every week is a 7-day window counted from launch. Dates are shown in UTC."
          >
            <span>{formatRankWeekRange(week)}</span>
            <span className="mx-1.5 text-muted-foreground/40" aria-hidden="true">
              /
            </span>
            <span>7 days</span>
          </p>
        </div>

        <button
          type="button"
          aria-label="Next week"
          disabled={week >= currentWeek}
          onClick={() => changeWeek(week + 1)}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-foreground/70 bg-card text-foreground shadow-[0_2px_0_var(--sketch-shadow)] transition-[transform,box-shadow,border-color,background-color,color] duration-150 motion-safe:hover:-translate-y-0.5 hover:border-foreground hover:bg-brand-soft hover:text-brand hover:shadow-[0_3px_0_var(--sketch-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:border-foreground/70 disabled:hover:bg-card disabled:hover:text-foreground"
        >
          <ChevronRight className="size-5" strokeWidth={2.2} aria-hidden="true" />
        </button>
      </section>

      <div className="mb-3 flex items-center justify-between gap-4 border-b border-dashed border-border pb-3 text-xs font-medium text-muted-foreground">
        <span>{isCurrentWeek ? "This week's standings" : `Week ${week + 1} standings`}</span>
        <span>
          {ranked.length} {ranked.length === 1 ? "site" : "sites"}
        </span>
      </div>

      {weekVoteTotal === 0 ? (
        <p className="mb-4 rounded-xl border-2 border-dashed border-foreground/20 bg-card px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {isCurrentWeek
            ? "No votes yet this week. Be the first to move the board."
            : "No votes were recorded in this 7-day window. The list follows the base31.org order."}
        </p>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <ol className="space-y-3">
        {visible.map((entry) => (
          <RankRow
            key={entry.site.url}
            entry={entry}
            animateLayout={!reducedMotion}
            canVote={isCurrentWeek}
            periodLabel={periodLabel}
            onVoteChange={handleVoteChange}
          />
        ))}
      </ol>

      {ranked.length > COLLAPSED_COUNT ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((value) => !value)}
            className="sketch-btn sketch-btn-paper inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {showAll ? "Show top 30" : `Show all ${ranked.length} sites`}
          </button>
        </div>
      ) : null}
    </main>
  );
}

export default RankContent;
