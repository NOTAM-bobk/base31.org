import { motion, useReducedMotion } from "framer-motion";
import { Brain, Dices, Flame, Scale, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Game = {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
};

const games: Game[] = [
  {
    title: "Bored button",
    description: "One click, one random site. Press it when you have nothing better to do.",
    icon: Dices,
    accent: "from-amber-500/15 to-amber-500/0 text-amber-600",
  },
  {
    title: "Site Tinder",
    description: "Swipe through sites. Keep the ones you like, skip the rest.",
    icon: Flame,
    accent: "from-rose-500/15 to-rose-500/0 text-rose-500",
  },
  {
    title: "This or that",
    description: "Two sites, one choice. Pick your favourite and watch the ranking shift.",
    icon: Scale,
    accent: "from-sky-500/15 to-sky-500/0 text-sky-500",
  },
  {
    title: "Website personality quiz",
    description: "A few quick questions to reveal which kind of web browsing soul you are.",
    icon: Brain,
    accent: "from-red-500/15 to-red-500/0 text-red-600 dark:text-red-400",
  },
];

function GameCard({ game, index }: { game: Game; index: number }) {
  const reducedMotion = useReducedMotion();
  const Icon = game.icon;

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
          aria-hidden
        />
        <span className="absolute right-3 top-3 rounded-full border border-border bg-background/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground backdrop-blur-sm">
          Soon
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h2 className="text-base font-semibold tracking-[-0.015em] text-foreground">
          {game.title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{game.description}</p>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="mt-3 inline-flex h-9 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-full border border-border bg-muted/40 text-xs font-medium text-muted-foreground"
        >
          <Sparkles className="size-3.5" aria-hidden />
          Play soon
        </button>
      </div>
    </motion.li>
  );
}

export function GamesContent() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
      <header className="flex flex-col gap-3 pb-10 pt-28 sm:pt-32">
        <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Games
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">
          Playful ways to find a new site. Pick a game — they open up soon.
        </p>
      </header>
      <ul className="grid gap-5 sm:grid-cols-2">
        {games.map((game, index) => (
          <GameCard key={game.title} game={game} index={index} />
        ))}
      </ul>
    </main>
  );
}

export default GamesContent;
