import { motion, useReducedMotion } from "framer-motion";
import { Brain, Dices, Flame, Scale, Sparkles, Swords, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommunityChat } from "@/components/community-chat";
import { SiteTinderGame } from "@/components/site-tinder-game";
import { ThisOrThatGame } from "@/components/this-or-that-game";
import { useAllSites } from "@/lib/directory-store";
import { recordGameStat } from "@/lib/game-stats";
import { cn } from "@/lib/utils";

type Game = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  available?: boolean;
  cta?: { label: string; icon: LucideIcon };
};

const games: Game[] = [
  {
    id: "bored-button",
    title: "Bored button",
    description: "One click, one random site. Press it when you have nothing better to do.",
    icon: Dices,
    accent: "from-amber-500/15 to-amber-500/0 text-amber-600",
    available: true,
    cta: { label: "Open a random site", icon: Dices },
  },
  {
    id: "site-tinder",
    title: "Site Tinder",
    description: "Swipe through sites. Each keep adds a vote to this week's rank; skip the rest.",
    icon: Flame,
    accent: "from-rose-500/15 to-rose-500/0 text-rose-500",
    available: true,
    cta: { label: "Play Site Tinder", icon: Flame },
  },
  {
    id: "this-or-that",
    title: "This or That",
    description: "Two sites, one choice. Pick your favorite and watch this week's ranking shift.",
    icon: Scale,
    accent: "from-sky-500/15 to-sky-500/0 text-sky-500",
    available: true,
    cta: { label: "Play This or That", icon: Swords },
  },
  {
    id: "website-personality-quiz",
    title: "Website personality quiz",
    description: "A few quick questions to reveal which kind of web browsing soul you are.",
    icon: Brain,
    accent: "from-red-500/15 to-red-500/0 text-red-600 dark:text-red-400",
  },
];

function GameCard({
  game,
  index,
  onPlay,
}: {
  game: Game;
  index: number;
  onPlay?: (() => void) | undefined;
}) {
  const reducedMotion = useReducedMotion();
  const Icon = game.icon;
  const CtaIcon = game.cta?.icon ?? Dices;
  const available = Boolean(game.available && onPlay);

  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-[border-color,box-shadow,translate] duration-300 ease-out hover:border-foreground/20 hover:shadow-[0_14px_34px_-18px_rgb(0_0_0/0.28)] motion-safe:hover:-translate-y-1"
    >
      <div
        className={cn(
          "relative flex h-28 items-center justify-center border-b border-border bg-gradient-to-b",
          game.accent,
        )}
      >
        <Icon
          className="size-9 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110"
          strokeWidth={1.4}
          aria-hidden="true"
        />
        <span
          className={cn(
            "absolute right-3 top-3 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide backdrop-blur-sm",
            available
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-border bg-background/90 text-muted-foreground",
          )}
        >
          {available ? "Live" : "Soon"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h2 className="text-base font-semibold tracking-[-0.015em] text-foreground">
          {game.title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{game.description}</p>
        {available ? (
          <button
            type="button"
            onClick={onPlay}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-foreground text-xs font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-[0.98]"
          >
            <CtaIcon className="size-3.5" aria-hidden="true" />
            {game.cta?.label ?? "Play now"}
          </button>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-3 inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-full border border-border bg-muted/40 text-xs font-medium text-muted-foreground"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Play soon
          </button>
        )}
      </div>
    </motion.li>
  );
}

export function GamesContent() {
  const allSites = useAllSites();
  const reducedMotion = useReducedMotion();
  const [lastPick, setLastPick] = useState<{ name: string; url: string } | null>(null);
  const [activeGame, setActiveGame] = useState<"this-or-that" | "site-tinder" | null>(null);
  const lastUrlRef = useRef<string | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeGame) return;
    const node = arenaRef.current;
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    }
  }, [activeGame, reducedMotion]);

  const openRandomSite = useCallback(() => {
    if (allSites.length === 0) return;
    const pool =
      allSites.length > 1 ? allSites.filter((site) => site.url !== lastUrlRef.current) : allSites;
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? allSites[0];
    if (!pick) return;
    lastUrlRef.current = pick.url;
    setLastPick({ name: pick.name, url: pick.url });
    recordGameStat({ game: "bored-button" });
    window.open(pick.url, "_blank", "noopener,noreferrer");
  }, [allSites]);

  const openThisOrThat = useCallback(() => setActiveGame("this-or-that"), []);
  const openSiteTinder = useCallback(() => setActiveGame("site-tinder"), []);

  const closeGame = useCallback(() => {
    setActiveGame(null);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion]);

  const gameActions: Record<string, (() => void) | undefined> = {
    "bored-button": openRandomSite,
    "site-tinder": openSiteTinder,
    "this-or-that": openThisOrThat,
  };

  return (
    <main className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
      <header className="flex flex-col gap-3 pb-10 pt-28 sm:pt-32">
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Games
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">
          Playful ways to find a new site. Spin the Bored button for a random pick, swipe through
          Site Tinder, or settle a matchup in This or That.
        </p>
      </header>

      {activeGame === "this-or-that" ? (
        <div ref={arenaRef} className="scroll-mt-24">
          <ThisOrThatGame onClose={closeGame} />
        </div>
      ) : activeGame === "site-tinder" ? (
        <div ref={arenaRef} className="scroll-mt-24">
          <SiteTinderGame onClose={closeGame} />
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {games.map((game, index) => (
            <GameCard
              key={game.id}
              game={game}
              index={index}
              onPlay={game.available ? gameActions[game.id] : undefined}
            />
          ))}
        </ul>
      )}

      <p aria-live="polite" className="mt-4 min-h-5 text-sm text-muted-foreground">
        {lastPick ? (
          <>
            Random pick:{" "}
            <a
              href={lastPick.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline decoration-border underline-offset-2 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {lastPick.name}
            </a>
          </>
        ) : null}
      </p>
      <CommunityChat />
    </main>
  );
}

export default GamesContent;
