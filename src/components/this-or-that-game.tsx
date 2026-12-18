import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  RotateCw,
  Shuffle,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCover } from "@/components/site-card";
import { SiteFavicon } from "@/components/site-favicon";
import { getCategoriesForSite } from "@/data/categories";
import { rankSites, type DirectorySite } from "@/data/rank";
import { getDirectoryState, toggleVote, useAllSites, useDirectory } from "@/lib/directory-store";
import { recordGameStat } from "@/lib/game-stats";
import {
  formatRankWeekRange,
  rankWeekIndexAt,
  selectWeekVotes,
  useCurrentRankWeek,
} from "@/lib/rank-weeks";
import { siteHost } from "@/lib/site-url";
import { duelPairKey, pickDuelPair, type DuelPair } from "@/lib/this-or-that";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Side = "left" | "right";

type PickOutcome = {
  side: Side;
  site: DirectorySite;
  other: DirectorySite;
  alreadyVoted: boolean;
  rankBefore: number | null;
  rankAfter: number;
  votesAfter: number;
};

function voteLabel(count: number): string {
  return `${count} ${count === 1 ? "vote" : "votes"}`;
}

function placeLabel(count: number): string {
  return `${count} ${count === 1 ? "place" : "places"}`;
}

function ChoiceCard({
  site,
  side,
  locked,
  outcomeSide,
  pendingSide,
  voted,
  onPick,
}: {
  site: DirectorySite;
  side: Side;
  locked: boolean;
  outcomeSide: Side | null;
  pendingSide: Side | null;
  voted: boolean;
  onPick: (side: Side) => void;
}) {
  const host = siteHost(site.url);
  const siteCategories = getCategoriesForSite(site);
  const category = siteCategories[0];
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const isChosen = outcomeSide === side;
  const isOther = outcomeSide !== null && !isChosen;
  const isPending = pendingSide === side;
  const interactive = !locked;
  const descriptionId = `duel-${side}-description`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[24px] border bg-card p-2.5 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_18px_40px_-32px_rgba(28,25,23,0.45)] transition-[border-color,box-shadow,opacity,filter,translate] duration-300 ease-out",
        interactive &&
          "hover:border-brand-border hover:shadow-[0_24px_48px_-32px_rgba(220,38,38,0.45)] motion-safe:hover:-translate-y-0.5",
        isPending && "border-brand-border",
        isChosen && "border-brand shadow-[0_24px_48px_-30px_var(--brand)] ring-2 ring-brand/15",
        isOther && "opacity-55 saturate-[0.7]",
      )}
    >
      <button
        type="button"
        onClick={() => onPick(side)}
        disabled={locked}
        aria-label={`Pick ${site.name}`}
        aria-pressed={outcomeSide ? isChosen : undefined}
        aria-describedby={descriptionId}
        className="absolute inset-0 z-20 cursor-pointer rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default"
      />

      <div className="relative">
        <SiteCover site={site} host={host} />
        {category ? (
          <span className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm">
            <span
              className={cn("size-1.5 rounded-full", visual?.dotClass ?? "bg-brand")}
              aria-hidden="true"
            />
            {category.name}
          </span>
        ) : null}
        {isChosen ? (
          <span className="pointer-events-none absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-brand-foreground shadow-sm">
            <Check className="size-3" strokeWidth={2.6} aria-hidden="true" />
            Your pick
          </span>
        ) : voted && !outcomeSide ? (
          <span className="pointer-events-none absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm">
            <Check className="size-3" strokeWidth={2.4} aria-hidden="true" />
            Voted
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-4">
        <div className="flex items-start gap-3">
          <SiteFavicon
            name={site.name}
            url={site.url}
            className="size-11 rounded-[12px] border border-border bg-white shadow-[0_4px_10px_-8px_rgba(28,25,23,0.35)]"
            imageClassName="size-6 rounded-[4px]"
            initialClassName={cn("text-lg", visual?.iconClass ?? "text-brand")}
          />
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 font-display text-[1.55rem] font-semibold leading-[1.02] tracking-[-0.035em] text-foreground">
              {site.name}
            </h3>
            <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
              {host || "base31.org"}
            </p>
          </div>
        </div>

        <p
          id={descriptionId}
          className="mt-3.5 line-clamp-4 text-[13px] leading-relaxed text-muted-foreground"
        >
          {site.description || "A fresh corner of the web, picked for the base31.org directory."}
        </p>

        <div className="min-h-5 flex-1" />

        <div
          className={cn(
            "mt-4 flex items-center justify-between gap-3 rounded-[16px] border px-3.5 py-3 text-sm font-semibold transition-colors",
            isChosen
              ? "border-brand/30 bg-brand text-brand-foreground"
              : isOther
                ? "border-border/80 bg-muted/40 text-muted-foreground"
                : "border-border/80 bg-muted/40 text-foreground",
            interactive &&
              "group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand",
          )}
        >
          <span>
            {isPending
              ? "Saving your vote…"
              : isChosen
                ? "Picked"
                : isOther
                  ? "Other choice"
                  : "Pick this"}
          </span>
          {isChosen ? (
            <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
          ) : isPending ? (
            <RotateCw className="size-4 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
          )}
        </div>
      </div>
    </article>
  );
}

export function ThisOrThatGame({ onClose }: { onClose: () => void }) {
  const allSites = useAllSites();
  const { weekVotedUrls, votes, weeklyVotes, status } = useDirectory();
  const reducedMotion = useReducedMotion();
  const [pair, setPair] = useState<DuelPair | null>(null);
  const [round, setRound] = useState(1);
  const [pendingSide, setPendingSide] = useState<Side | null>(null);
  const [outcome, setOutcome] = useState<PickOutcome | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const actingRef = useRef(false);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const gameRootRef = useRef<HTMLElement>(null);
  const duelRef = useRef<HTMLDivElement>(null);
  const focusChoiceRef = useRef(false);

  const pending = pendingSide !== null;
  const locked = pending || Boolean(outcome) || status === "loading";

  useEffect(() => {
    if (pair) return;
    const next = pickDuelPair(allSites);
    if (next) setPair(next);
  }, [allSites, pair]);

  useEffect(() => {
    if (!outcome) return;
    nextButtonRef.current?.focus({ preventScroll: true });
  }, [outcome]);

  useEffect(() => {
    if (!focusChoiceRef.current || !pair) return;
    focusChoiceRef.current = false;
    duelRef.current
      ?.querySelector<HTMLButtonElement>('button[aria-label^="Pick "]')
      ?.focus({ preventScroll: true });
  }, [pair, round]);

  const currentWeek = useCurrentRankWeek();
  const weekVotes = useMemo(
    () => selectWeekVotes(weeklyVotes, votes, currentWeek, currentWeek),
    [weeklyVotes, votes, currentWeek],
  );
  const leaders = useMemo(
    () => rankSites(allSites, weekVotes, weekVotedUrls).slice(0, 5),
    [allSites, weekVotes, weekVotedUrls],
  );

  const handlePick = useCallback(
    async (side: Side) => {
      if (!pair || actingRef.current || outcome) return;
      const site = side === "left" ? pair[0] : pair[1];
      const other = side === "left" ? pair[1] : pair[0];
      const before = getDirectoryState();
      if (before.status === "loading") return;

      setErrorMessage(null);
      const week = rankWeekIndexAt(Date.now());
      const votesBefore = selectWeekVotes(before.weeklyVotes, before.votes, week, week);
      const beforeEntry = rankSites(allSites, votesBefore, before.weekVotedUrls).find(
        (entry) => entry.site.url === site.url,
      );

      if (before.weekVotedUrls.includes(site.url)) {
        recordGameStat({ game: "this-or-that", voted: false });
        setOutcome({
          side,
          site,
          other,
          alreadyVoted: true,
          rankBefore: beforeEntry?.rank ?? null,
          rankAfter: beforeEntry?.rank ?? 0,
          votesAfter: beforeEntry?.votes ?? 0,
        });
        return;
      }

      actingRef.current = true;
      setPendingSide(side);
      const result = await toggleVote(site.url);
      actingRef.current = false;
      setPendingSide(null);

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      recordGameStat({ game: "this-or-that", voted: true });
      const after = getDirectoryState();
      const votesAfter = selectWeekVotes(after.weeklyVotes, after.votes, week, week);
      const afterEntry = rankSites(allSites, votesAfter, after.weekVotedUrls).find(
        (entry) => entry.site.url === site.url,
      );
      setOutcome({
        side,
        site,
        other,
        alreadyVoted: false,
        rankBefore: beforeEntry?.rank ?? null,
        rankAfter: afterEntry?.rank ?? 0,
        votesAfter: afterEntry?.votes ?? result.votes,
      });
    },
    [allSites, outcome, pair],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const root = gameRootRef.current;
      if (!root) return;
      const target = event.target instanceof Element ? event.target : null;
      if (
        target?.closest(
          "a, input, textarea, select, [contenteditable='true'], [data-no-arrow-pick]",
        )
      )
        return;
      if (target && target !== document.body && !root.contains(target)) return;
      if (!pair || outcome || pending || getDirectoryState().status === "loading") return;
      event.preventDefault();
      void handlePick(event.key === "ArrowLeft" ? "left" : "right");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePick, outcome, pair, pending]);

  const dealNextPair = () => {
    if (actingRef.current) return;
    const excludeUrls = pair ? pair.map((site) => site.url) : [];
    const next = pickDuelPair(allSites, { excludeUrls });
    if (!next) return;
    focusChoiceRef.current = true;
    setPair(next);
    setOutcome(null);
    setErrorMessage(null);
    setPendingSide(null);
    setRound((value) => value + 1);
  };

  const matchKey = pair ? `${round}:${duelPairKey(pair)}` : `loading:${round}`;
  const outcomeSide = outcome?.side ?? null;
  const shift = outcome && outcome.rankBefore !== null ? outcome.rankBefore - outcome.rankAfter : 0;
  const resultDetail = outcome
    ? `${outcome.alreadyVoted ? "Still" : "Now"} #${outcome.rankAfter} this week with ${voteLabel(
        outcome.votesAfter,
      )}.${shift > 0 ? ` Up ${placeLabel(shift)} from #${outcome.rankBefore}.` : ""}`
    : "";

  return (
    <section ref={gameRootRef} aria-labelledby="this-or-that-heading" className="scroll-mt-24">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          data-no-arrow-pick="true"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="size-4" strokeWidth={2} aria-hidden="true" />
          All games
        </button>
        <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium tabular-nums text-muted-foreground">
          Match {round}
        </span>
      </div>

      <div className="mb-6 max-w-2xl">
        <h2
          id="this-or-that-heading"
          className="font-display text-4xl font-semibold leading-[0.95] tracking-[-0.045em] text-foreground sm:text-5xl"
        >
          This or That
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Two sites enter. Pick the one you would rather open. Your pick adds a real vote to this
          week&apos;s rank.
        </p>
      </div>

      {pair ? (
        <>
          <p className="sr-only" aria-live="polite">
            Match {round}: {pair[0].name} or {pair[1].name}.
          </p>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
            <div ref={duelRef} className="min-w-0">
              <motion.div
                key={matchKey}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: EASE }}
              >
                <div className="relative grid gap-4 md:grid-cols-2 md:gap-8">
                  <ChoiceCard
                    site={pair[0]}
                    side="left"
                    locked={locked}
                    outcomeSide={outcomeSide}
                    pendingSide={pendingSide}
                    voted={weekVotedUrls.includes(pair[0].url)}
                    onPick={(side) => void handlePick(side)}
                  />

                  <div
                    aria-hidden="true"
                    className="flex items-center justify-center gap-3 py-0.5 md:hidden"
                  >
                    <span className="h-px flex-1 bg-border" />
                    <span className="flex size-9 items-center justify-center rounded-full border border-border bg-background font-display text-xs font-semibold lowercase text-muted-foreground shadow-sm">
                      or
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>

                  <ChoiceCard
                    site={pair[1]}
                    side="right"
                    locked={locked}
                    outcomeSide={outcomeSide}
                    pendingSide={pendingSide}
                    voted={weekVotedUrls.includes(pair[1].url)}
                    onPick={(side) => void handlePick(side)}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-30 hidden size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background font-display text-sm font-semibold lowercase text-muted-foreground shadow-[0_8px_20px_-10px_rgba(28,25,23,0.4)] md:flex"
                  >
                    or
                  </div>
                </div>
              </motion.div>

              {outcome ? (
                <div
                  role="status"
                  className="mt-5 flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
                      <Check className="size-4" strokeWidth={2.6} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {outcome.alreadyVoted
                          ? `${outcome.site.name} already has your vote.`
                          : `Vote cast for ${outcome.site.name}.`}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {resultDetail}
                      </p>
                    </div>
                  </div>
                  <button
                    ref={nextButtonRef}
                    type="button"
                    onClick={dealNextPair}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-[0.98]"
                  >
                    Next pair
                    <ArrowRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    {status === "loading" ? (
                      "Loading live votes…"
                    ) : pending ? (
                      "Saving your vote…"
                    ) : (
                      <>
                        <span className="hidden sm:inline">
                          Press{" "}
                          <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground">
                            ←
                          </kbd>{" "}
                          or{" "}
                          <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground">
                            →
                          </kbd>{" "}
                          to pick, or click a card.
                        </span>
                        <span className="sm:hidden">Tap a card to pick.</span>
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={dealNextPair}
                    disabled={pending || status === "loading"}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Shuffle className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    Shuffle pair
                  </button>
                </div>
              )}

              {errorMessage ? (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
                >
                  {errorMessage}
                </p>
              ) : null}
            </div>

            <aside
              aria-labelledby="live-leaders-heading"
              className="rounded-[24px] border border-border bg-card p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_18px_40px_-32px_rgba(28,25,23,0.45)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Week {currentWeek + 1}
                  </p>
                  <h3
                    id="live-leaders-heading"
                    className="mt-0.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground"
                  >
                    Live top 5
                  </h3>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Trophy className="size-4" strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-xs tabular-nums text-muted-foreground">
                {formatRankWeekRange(currentWeek)}
              </p>

              <ol className="mt-4 space-y-1">
                {leaders.map((entry) => {
                  const siteCategories = getCategoriesForSite(entry.site);
                  const category = siteCategories[0];
                  const visual = category ? categoryVisuals[category.slug] : undefined;
                  const isPicked = outcome?.site.url === entry.site.url;
                  return (
                    <motion.li
                      key={entry.site.url}
                      layout={reducedMotion ? false : "position"}
                      transition={{ layout: { duration: 0.35, ease: EASE } }}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors",
                        isPicked && "bg-brand-soft",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-lg font-display text-sm font-semibold leading-none tabular-nums",
                          entry.rank <= 3
                            ? "bg-brand-soft text-brand"
                            : "bg-muted/70 text-muted-foreground",
                        )}
                      >
                        {entry.rank}
                      </span>
                      <SiteFavicon
                        name={entry.site.name}
                        url={entry.site.url}
                        className="size-8 rounded-[10px] border border-border bg-white"
                        imageClassName="size-4 rounded-[3px]"
                        initialClassName={cn("text-xs", visual?.iconClass ?? "text-brand")}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold tracking-[-0.01em] text-foreground">
                          {entry.site.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {siteHost(entry.site.url)}
                        </p>
                      </div>
                      <span
                        className="shrink-0 text-xs font-semibold tabular-nums text-foreground/80"
                        title={`${voteLabel(entry.votes)} this week`}
                      >
                        {entry.votes}
                      </span>
                    </motion.li>
                  );
                })}
              </ol>

              <Link
                to="/"
                search={{ tab: 1 }}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-brand-border hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                See full rank
                <ChevronRight className="size-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </>
      ) : (
        <div
          aria-busy="true"
          aria-label="Dealing a matchup"
          className="grid gap-4 md:grid-cols-2 md:gap-8"
        >
          <div className="h-[23rem] rounded-[24px] border border-border bg-card motion-safe:animate-pulse" />
          <div className="h-[23rem] rounded-[24px] border border-border bg-card motion-safe:animate-pulse" />
        </div>
      )}
    </section>
  );
}

export default ThisOrThatGame;
