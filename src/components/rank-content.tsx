import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Globe2, Minus, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Movement = { direction: "up" | "down" | "same"; delta: number };

type RankedSite = {
  id: string;
  name: string;
  description: string;
  movement: Movement;
};

// Placeholder sites only — no data is fetched or seeded.
const rankedSites: RankedSite[] = [
  {
    id: "site-01",
    name: "Skeleton site 01",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "up", delta: 3 },
  },
  {
    id: "site-02",
    name: "Skeleton site 02",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "same", delta: 0 },
  },
  {
    id: "site-03",
    name: "Skeleton site 03",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "down", delta: 2 },
  },
  {
    id: "site-04",
    name: "Skeleton site 04",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "up", delta: 1 },
  },
  {
    id: "site-05",
    name: "Skeleton site 05",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "down", delta: 4 },
  },
  {
    id: "site-06",
    name: "Skeleton site 06",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "same", delta: 0 },
  },
  {
    id: "site-07",
    name: "Skeleton site 07",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "up", delta: 2 },
  },
  {
    id: "site-08",
    name: "Skeleton site 08",
    description: "Placeholder description — real site details land here.",
    movement: { direction: "down", delta: 1 },
  },
];

function MovementBadge({ movement }: { movement: Movement }) {
  if (movement.direction === "same") {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
        <Minus className="size-3" strokeWidth={2.4} aria-hidden />
        <span className="sr-only">No change</span>
      </span>
    );
  }

  const isUp = movement.direction === "up";
  const Icon = isUp ? ArrowUp : ArrowDown;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums",
        isUp ? "text-emerald-600" : "text-rose-500",
      )}
    >
      <Icon className="size-3" strokeWidth={2.6} aria-hidden />
      {movement.delta}
      <span className="sr-only">{isUp ? "places up" : "places down"}</span>
    </span>
  );
}

function RankRow({ site, rank, index }: { site: RankedSite; rank: number; index: number }) {
  const reducedMotion = useReducedMotion();
  const [voted, setVoted] = useState(false);
  const votes = 100 - index * 7 + (voted ? 1 : 0);

  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-[border-color,box-shadow,transform,translate] duration-200 ease-out hover:border-foreground/20 hover:shadow-sm motion-safe:hover:-translate-y-0.5 sm:gap-4 sm:p-4"
    >
      <div className="flex w-10 shrink-0 flex-col items-center gap-0.5">
        <span className="font-display text-2xl leading-none tabular-nums text-foreground sm:text-3xl">
          {String(rank).padStart(2, "0")}
        </span>
        <MovementBadge movement={site.movement} />
      </div>

      <div
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50"
      >
        <Globe2 className="size-5 text-muted-foreground/25" strokeWidth={1.2} />
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-medium text-foreground sm:text-[15px]">{site.name}</h2>
        <p className="truncate text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
          {site.description}
        </p>
      </div>

      <button
        type="button"
        aria-pressed={voted}
        aria-label={voted ? `Remove your vote for ${site.name}` : `Vote for ${site.name}`}
        onClick={() => setVoted((value) => !value)}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-[color,background-color,border-color,transform,scale] duration-200 motion-safe:active:scale-95 sm:px-4",
          voted
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background text-foreground hover:bg-muted",
        )}
      >
        <ThumbsUp className="size-3.5" aria-hidden />
        <span className="hidden sm:inline">Vote</span>
        <span className="tabular-nums">{votes}</span>
      </button>
    </motion.li>
  );
}

export function RankContent() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-16 sm:px-10">
      <header className="flex flex-col gap-3 pb-8 pt-28 sm:pt-32">
        <h1 className="font-display text-4xl leading-none text-foreground sm:text-6xl">Rank</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">
          The sites people keep coming back to — in order. Placeholder sites for now, ready for real
          rankings.
        </p>
      </header>

      <div className="mb-3 flex items-center justify-between border-b border-border pb-3 text-[11px] uppercase tracking-wide text-muted-foreground">
        <span>Rank</span>
        <span>Todays standings</span>
      </div>

      <ol className="space-y-3">
        {rankedSites.map((site, index) => (
          <RankRow key={site.id} site={site} rank={index + 1} index={index} />
        ))}
      </ol>
    </main>
  );
}

export default RankContent;
