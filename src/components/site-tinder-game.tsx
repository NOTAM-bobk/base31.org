import { Link } from "@tanstack/react-router";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { ArrowLeft, ArrowUpRight, Check, Heart, RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCover } from "@/components/site-card";
import { SiteFavicon } from "@/components/site-favicon";
import { getCategoriesForSite } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { getDirectoryState, toggleVote, useAllSites } from "@/lib/directory-store";
import { recordGameStat } from "@/lib/game-stats";
import { buildTinderDeck } from "@/lib/site-tinder";
import { siteHost } from "@/lib/site-url";
import { cn } from "@/lib/utils";

type Decision = "keep" | "skip";

const SWIPE_DISTANCE = 110;
const SWIPE_VELOCITY = 550;

function TinderCard({
  site,
  x,
  rotate,
  reducedMotion,
  onDecide,
}: {
  site: DirectorySite;
  x: ReturnType<typeof useMotionValue<number>>;
  rotate: ReturnType<typeof useTransform<number, number>>;
  reducedMotion: boolean;
  onDecide: (decision: Decision) => void;
}) {
  const host = siteHost(site.url);
  const siteCategories = getCategoriesForSite(site);
  const category = siteCategories[0];
  const visual = category ? categoryVisuals[category.slug] : undefined;

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) {
      onDecide("keep");
    } else if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) {
      onDecide("skip");
    } else {
      x.set(0);
    }
  };

  return (
    <motion.article
      style={{ x, rotate }}
      drag={reducedMotion ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={handleDragEnd}
      initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative flex touch-pan-y flex-col overflow-hidden rounded-[24px] border border-border bg-card p-2.5 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_18px_40px_-32px_rgba(28,25,23,0.45)]",
        !reducedMotion && "cursor-grab active:cursor-grabbing",
      )}
    >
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
      </div>

      <div className="px-2 pb-2 pt-4">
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
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand-border hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Open
            <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </a>
        </div>

        <p className="mt-3.5 line-clamp-4 text-[13px] leading-relaxed text-muted-foreground">
          {site.description || "A fresh corner of the web, picked for the base31.org directory."}
        </p>

        {site.tags && site.tags.length > 0 ? (
          <ul
            aria-label="Tags"
            className="mt-3 truncate whitespace-nowrap text-[11px] text-muted-foreground/85"
          >
            {site.tags.slice(0, 4).map((tag) => (
              <li key={tag} className="mr-1.5 inline last:mr-0">
                #{tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </motion.article>
  );
}

export function SiteTinderGame({ onClose }: { onClose: () => void }) {
  const allSites = useAllSites();
  const reducedMotion = useReducedMotion() ?? false;
  const [deck, setDeck] = useState<DirectorySite[]>(() => buildTinderDeck(allSites));
  const [index, setIndex] = useState(0);
  const [keptThisRound, setKeptThisRound] = useState<DirectorySite[]>([]);
  const [lastMessage, setLastMessage] = useState("");
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-9, 9]);
  const gameRootRef = useRef<HTMLElement>(null);
  const keepButtonRef = useRef<HTMLButtonElement>(null);
  const actionIdRef = useRef(0);

  const currentSite = deck[index] ?? null;
  const finished = deck.length > 0 && index >= deck.length;
  const keptCount = keptThisRound.length;
  const skippedCount = Math.max(0, index - keptCount);

  const decide = useCallback(
    (decision: Decision) => {
      const site = deck[index];
      if (!site) return;
      const actionId = ++actionIdRef.current;
      recordGameStat({ game: "site-tinder", decision, siteUrl: site.url });
      if (decision === "skip") {
        setLastMessage(`Skipped ${site.name}.`);
        x.set(0);
        setIndex((value) => value + 1);
        return;
      }

      setKeptThisRound((previous) => [site, ...previous]);
      x.set(0);
      setIndex((value) => value + 1);

      const state = getDirectoryState();
      if (state.status !== "ready") {
        setLastMessage(`Kept ${site.name}.`);
        return;
      }
      if (state.weekVotedUrls.includes(site.url)) {
        setLastMessage(`Kept ${site.name}. It already has your vote this week.`);
        return;
      }

      setLastMessage(`Kept ${site.name}. Adding your vote to this week's rank…`);
      void toggleVote(site.url).then((result) => {
        if (result.ok && result.voted) {
          if (actionIdRef.current === actionId) {
            setLastMessage(`Kept ${site.name}. +1 vote in this week's rank.`);
          }
          return;
        }
        if (!result.ok) {
          toast.error(result.error);
          if (actionIdRef.current === actionId) {
            setLastMessage(`Kept ${site.name}. Your vote was not saved.`);
          }
        }
      });
    },
    [deck, index, x],
  );

  const restart = useCallback(() => {
    x.set(0);
    setDeck(buildTinderDeck(allSites));
    setIndex(0);
    setKeptThisRound([]);
    setLastMessage("");
    keepButtonRef.current?.focus({ preventScroll: true });
  }, [allSites, x]);

  // Arrow keys work like the buttons: ← skips, → keeps.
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
      ) {
        return;
      }
      if (target && target !== document.body && !root.contains(target)) return;
      if (!currentSite) return;
      event.preventDefault();
      decide(event.key === "ArrowLeft" ? "skip" : "keep");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentSite, decide]);

  return (
    <section ref={gameRootRef} aria-labelledby="site-tinder-heading" className="scroll-mt-24">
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
          {finished
            ? "Deck complete"
            : `Card ${Math.min(index + 1, deck.length)} of ${deck.length}`}
        </span>
      </div>

      <div className="mb-6 max-w-2xl">
        <h2
          id="site-tinder-heading"
          className="font-display text-4xl font-semibold leading-[0.95] tracking-[-0.045em] text-foreground sm:text-5xl"
        >
          Site Tinder
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          One site at a time. Drag the card or press ← to skip, and → to keep the ones you would
          open again. Each site you keep adds a real vote to this week&apos;s rank.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
        <div className="min-w-0">
          {currentSite ? (
            <>
              <p className="sr-only" aria-live="polite">
                Card {index + 1} of {deck.length}: {currentSite.name}.
              </p>

              <div className="mx-auto w-full max-w-xl">
                <TinderCard
                  key={currentSite.url}
                  site={currentSite}
                  x={x}
                  rotate={rotate}
                  reducedMotion={reducedMotion}
                  onDecide={decide}
                />
              </div>

              <div className="mx-auto mt-5 flex w-full max-w-xl items-center gap-3">
                <button
                  type="button"
                  onClick={() => decide("skip")}
                  className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-[border-color,background-color,scale] duration-200 hover:border-foreground/25 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-[0.97]"
                >
                  <X className="size-4" strokeWidth={2.4} aria-hidden="true" />
                  Skip
                </button>
                <button
                  ref={keepButtonRef}
                  type="button"
                  onClick={() => decide("keep")}
                  className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-[0_16px_34px_-22px_var(--brand)] transition-[opacity,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-[0.97]"
                >
                  <Heart className="size-4" strokeWidth={2.4} aria-hidden="true" />
                  Keep
                </button>
              </div>

              <p className="mt-3 text-center text-xs text-muted-foreground">
                <span className="hidden sm:inline">
                  Press{" "}
                  <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground">
                    ←
                  </kbd>{" "}
                  to skip or{" "}
                  <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground">
                    →
                  </kbd>{" "}
                  to keep, or drag the card.
                </span>
                <span className="sm:hidden">Drag the card or tap a button.</span>
              </p>
            </>
          ) : finished ? (
            <div className="mx-auto flex w-full max-w-xl flex-col items-center rounded-[24px] border border-border bg-card px-6 py-10 text-center shadow-[0_1px_2px_rgba(28,25,23,0.04),0_18px_40px_-32px_rgba(28,25,23,0.45)]">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Check className="size-5" strokeWidth={2.6} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground">
                That was the whole deck
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                You kept {keptCount} of {deck.length} sites and skipped {skippedCount}. Each keep
                added a vote to this week&apos;s rank. Your game stats are saved in Profile.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={restart}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <RotateCw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                  Shuffle again
                </button>
                <Link
                  to="/"
                  search={{ tab: 4 }}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-brand-border hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  View game stats
                </Link>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex h-[26rem] w-full max-w-xl items-center justify-center rounded-[24px] border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
              No sites to show yet. Try again in a moment.
            </div>
          )}

          <p
            role="status"
            aria-live="polite"
            className="mt-3 min-h-5 text-center text-xs font-medium text-muted-foreground"
          >
            {lastMessage}
          </p>
        </div>

        <aside
          aria-labelledby="tinder-keeps-heading"
          className="rounded-[24px] border border-border bg-card p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_18px_40px_-32px_rgba(28,25,23,0.45)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">This round</p>
              <h3
                id="tinder-keeps-heading"
                className="mt-0.5 font-display text-2xl font-semibold tracking-[-0.035em] text-foreground"
              >
                Your keeps
              </h3>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Heart className="size-4" strokeWidth={2} aria-hidden="true" />
            </span>
          </div>

          {keptThisRound.length > 0 ? (
            <ul className="mt-4 space-y-1">
              {keptThisRound.map((site) => (
                <li key={site.url} className="flex items-center gap-2.5 rounded-xl px-2 py-2">
                  <SiteFavicon
                    name={site.name}
                    url={site.url}
                    className="size-8 rounded-[10px] border border-border bg-white"
                    imageClassName="size-4 rounded-[3px]"
                    initialClassName="text-xs text-brand"
                  />
                  <div className="min-w-0 flex-1">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-xs font-semibold tracking-[-0.01em] text-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      {site.name}
                    </a>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {siteHost(site.url)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Sites you keep show up here. Each keep adds a vote to this week&apos;s rank and
              counts toward the game stats in your profile.
            </p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 text-center">
            <div className="rounded-xl bg-muted/40 px-2 py-2.5">
              <dt className="text-[11px] text-muted-foreground">Kept</dt>
              <dd className="font-display text-xl font-semibold tabular-nums text-foreground">
                {keptCount}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 px-2 py-2.5">
              <dt className="text-[11px] text-muted-foreground">Skipped</dt>
              <dd className="font-display text-xl font-semibold tabular-nums text-foreground">
                {skippedCount}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={restart}
            className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-brand-border hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RotateCw className="size-3.5" strokeWidth={2} aria-hidden="true" />
            Reshuffle deck
          </button>
        </aside>
      </div>
    </section>
  );
}

export default SiteTinderGame;
