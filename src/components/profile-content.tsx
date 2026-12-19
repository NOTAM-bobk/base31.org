import { Link } from "@tanstack/react-router";
import {
  ArrowUp,
  ArrowUpRight,
  Dices,
  ExternalLink,
  Flame,
  Gamepad2,
  Info,
  Plus,
  RotateCw,
  Scale,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { useMemo } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { SiteFavicon } from "@/components/site-favicon";
import { SketchSquiggle } from "@/components/sketch-marks";
import { VoteButton } from "@/components/vote-button";
import { getCategoriesForSite } from "@/data/categories";
import { rankSites, type DirectorySite } from "@/data/rank";
import { retryDirectory, useAllSites, useDirectory } from "@/lib/directory-store";
import { totalRoundsPlayed, useGameStats } from "@/lib/game-stats";
import { siteHost } from "@/lib/site-url";
import { cn } from "@/lib/utils";

function StatCard({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: typeof ArrowUp;
  label: string;
  value: number;
  note: string;
}) {
  return (
    <div className="sketch-panel rounded-2xl bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-4xl font-semibold leading-none tracking-[-0.04em] tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-2 line-clamp-1 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function GameStatCard({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  note: string;
}) {
  return (
    <div className="sketch-panel rounded-2xl bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/70 text-foreground/75">
          <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2.5 font-display text-3xl font-semibold leading-none tracking-[-0.04em] tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-muted-foreground">{note}</p>
    </div>
  );
}

export function ProfileContent() {
  const allSites = useAllSites();
  const { votedUrls, votes, status, error } = useDirectory();
  const gameStats = useGameStats();

  const ranked = useMemo(() => rankSites(allSites, votes, votedUrls), [allSites, votedUrls, votes]);
  const rankByUrl = useMemo(
    () => new Map(ranked.map((entry) => [entry.site.url, entry])),
    [ranked],
  );

  const votedSites = useMemo(
    () =>
      votedUrls
        .map((url) => allSites.find((site) => site.url === url))
        .filter((site): site is DirectorySite => Boolean(site))
        .sort(
          (a, b) =>
            (rankByUrl.get(a.url)?.rank ?? Number.MAX_SAFE_INTEGER) -
            (rankByUrl.get(b.url)?.rank ?? Number.MAX_SAFE_INTEGER),
        ),
    [allSites, rankByUrl, votedUrls],
  );

  const submissionSites = useMemo(() => allSites.filter((site) => site.isMine), [allSites]);

  const keptSites = useMemo(
    () =>
      gameStats.keptSites
        .map((url) => allSites.find((site) => site.url === url))
        .filter((site): site is DirectorySite => Boolean(site))
        .slice(0, 8),
    [allSites, gameStats.keptSites],
  );

  const topVote = votedSites[0];
  const topVoteEntry = topVote ? rankByUrl.get(topVote.url) : undefined;
  const roundsPlayed = totalRoundsPlayed(gameStats);
  const tinderSwipes = gameStats.siteTinderKept + gameStats.siteTinderSkipped;
  const tinderDecks = gameStats.siteTinderDecks;

  return (
    <main className="mx-auto max-w-4xl px-6 pb-16 pt-28 sm:px-10 sm:pt-32">
      <header>
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Profile
        </h1>
        <SketchSquiggle className="mt-4 h-3 w-32 text-brand" />
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          Your votes, game stats and the sites you added from this browser. Vote totals are shared
          with every visitor.
        </p>
      </header>

      {status === "error" ? (
        <div
          role="alert"
          className="mt-5 flex flex-col items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 text-sm text-amber-800 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2">
            <Info className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            {error ?? "Live activity is unavailable right now."}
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

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={ArrowUp}
          label="Votes cast"
          value={votedSites.length}
          note={
            topVoteEntry && topVote
              ? `Top pick: #${topVoteEntry.rank} ${topVote.name}`
              : "Back a site on Rank"
          }
        />
        <StatCard
          icon={Sparkles}
          label="Sites added"
          value={submissionSites.length}
          note={
            submissionSites.length > 0
              ? `Latest: ${submissionSites[0]?.name ?? ""}`
              : "Share something you made"
          }
        />
        <Link
          to="/submit"
          className="sketch-panel sketch-lift is-brand group flex flex-col justify-between rounded-2xl bg-card p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-foreground">Have another site?</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-brand text-brand-foreground">
              <Plus className="size-4" strokeWidth={2.2} aria-hidden="true" />
            </span>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-lg font-semibold tracking-[-0.025em] text-foreground">
            Add it to base31.org
            <ArrowUpRight
              className="size-4 text-brand motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>

      <section aria-labelledby="game-stats-heading" className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="game-stats-heading"
              className="font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl"
            >
              Game stats
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your progress in the games on base31.org, saved in this browser.
            </p>
          </div>
          <Link
            to="/"
            search={{ tab: 3 }}
            className="sketch-link hidden shrink-0 items-center gap-1 text-sm font-medium text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:inline-flex"
          >
            Open Games
            <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <GameStatCard
            icon={Gamepad2}
            label="Rounds played"
            value={roundsPlayed}
            note={
              roundsPlayed > 0
                ? "Site Tinder decks + This or That matches"
                : "Finish a Site Tinder deck or pick a This or That match"
            }
          />
          <GameStatCard
            icon={Dices}
            label="Bored button"
            value={gameStats.boredPicks}
            note="Random sites opened"
          />
          <GameStatCard
            icon={Scale}
            label="This or That"
            value={gameStats.thisOrThatMatches}
            note={
              gameStats.thisOrThatVotes > 0
                ? `${gameStats.thisOrThatVotes} ${gameStats.thisOrThatVotes === 1 ? "vote" : "votes"} cast`
                : "Pick a winner to start"
            }
          />
          <GameStatCard
            icon={Flame}
            label="Site Tinder cards seen"
            value={tinderSwipes}
            note={
              tinderSwipes > 0
                ? `${tinderDecks} ${tinderDecks === 1 ? "deck" : "decks"} · ${gameStats.siteTinderKept} kept, ${gameStats.siteTinderSkipped} skipped`
                : "No cards seen yet"
            }
          />
        </div>

        {keptSites.length > 0 ? (
          <div className="sketch-panel mt-4 rounded-2xl bg-card p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-foreground">Kept from Site Tinder</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {keptSites.map((site) => (
                <li key={site.url}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-foreground/25 bg-card py-1 pl-1.5 pr-3 text-xs font-medium text-foreground shadow-[0_2px_0_var(--sketch-shadow)] transition-[transform,box-shadow,border-color,background-color,color] motion-safe:hover:-translate-y-0.5 hover:border-foreground hover:bg-brand-soft hover:text-brand hover:shadow-[0_3px_0_var(--sketch-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <SiteFavicon
                      name={site.name}
                      url={site.url}
                      className="size-6 rounded-full border border-border bg-white"
                      imageClassName="size-3.5 rounded-full"
                      initialClassName="text-[10px]"
                    />
                    <span className="max-w-[11rem] truncate">{site.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="votes-heading" className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="votes-heading"
              className="font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl"
            >
              Your votes
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every site you&apos;ve backed and where it stands now.
            </p>
          </div>
          {votedSites.length > 0 ? (
            <Link
              to="/"
              search={{ tab: 1 }}
              className="sketch-link hidden shrink-0 items-center gap-1 text-sm font-medium text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:inline-flex"
            >
              Open Rank
              <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {votedSites.length === 0 ? (
          status === "loading" ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-foreground/20 bg-card px-5 py-7 text-sm text-muted-foreground">
              Loading your votes…
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl border-2 border-dashed border-foreground/20 bg-card px-5 py-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">No votes yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Open Rank and vote for a site you&apos;d recommend. Your picks appear here.
                </p>
              </div>
              <Link
                to="/"
                search={{ tab: 1 }}
                className="sketch-btn sketch-btn-ink inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Trophy className="size-3.5" strokeWidth={2} aria-hidden="true" />
                Open Rank
              </Link>
            </div>
          )
        ) : (
          <ul className="mt-5 space-y-3">
            {votedSites.map((site) => {
              const entry = rankByUrl.get(site.url);
              const siteCategories = getCategoriesForSite(site);
              const category = siteCategories[0];
              const visual = category ? categoryVisuals[category.slug] : undefined;
              const host = siteHost(site.url);
              return (
                <li
                  key={site.url}
                  className="sketch-panel group flex items-center gap-3 rounded-2xl bg-card p-3 sm:gap-4 sm:p-4"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-lg font-semibold leading-none tabular-nums",
                      entry && entry.rank <= 3
                        ? "bg-brand-soft text-brand"
                        : "bg-muted/70 text-foreground/70",
                    )}
                    title={entry ? `Rank ${entry.rank}` : undefined}
                  >
                    {entry?.rank ?? "–"}
                  </span>
                  <SiteFavicon
                    name={site.name}
                    url={site.url}
                    className="hidden size-10 rounded-xl border border-border bg-white sm:flex"
                    imageClassName="size-5 rounded-[4px]"
                    initialClassName={cn("text-base", visual?.iconClass ?? "text-brand")}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold tracking-[-0.015em] text-foreground">
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 rounded-sm outline-none transition-colors hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <span className="truncate">{site.name}</span>
                        <ExternalLink
                          className="size-3 shrink-0 text-muted-foreground/50"
                          aria-hidden="true"
                        />
                      </a>
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {host}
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
                  </div>
                  <VoteButton site={site} />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="submissions-heading" className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="submissions-heading"
              className="font-display text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl"
            >
              Your submissions
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sites you added to base31.org. They appear for every visitor in Discover, Rank, and
              their category.
            </p>
          </div>
          {submissionSites.length > 0 ? (
            <Link
              to="/submit"
              className="sketch-link hidden shrink-0 items-center gap-1 text-sm font-medium text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:inline-flex"
            >
              Submit another
              <Plus className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {submissionSites.length === 0 ? (
          status === "loading" ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-foreground/20 bg-card px-5 py-7 text-sm text-muted-foreground">
              Loading your submissions…
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl border-2 border-dashed border-foreground/20 bg-card px-5 py-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Nothing added yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Built something small and useful? Put it on the map in three steps.
                </p>
              </div>
              <Link
                to="/submit"
                className="sketch-btn sketch-btn-brand inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                Submit a site
              </Link>
            </div>
          )
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {submissionSites.map((site) => (
              <SiteCard key={site.url} site={site} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default ProfileContent;
