import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { DirectorySite } from "@/data/rank";
import { toggleVote, useDirectory } from "@/lib/directory-store";
import { cn } from "@/lib/utils";

export type VoteChange = {
  name: string;
  voted: boolean;
  votes: number;
};

export function VoteButton({
  site,
  preview = false,
  voteCount,
  className,
  onVoteChange,
}: {
  site: DirectorySite;
  preview?: boolean;
  /** Show a specific count, such as the selected week's total on Rank. */
  voteCount?: number;
  className?: string;
  onVoteChange?: (change: VoteChange) => void;
}) {
  const { weekVotedUrls, votes: voteCounts, status } = useDirectory();
  const [pending, setPending] = useState(false);

  const voted = !preview && weekVotedUrls.includes(site.url);
  const votes = preview ? 0 : (voteCount ?? voteCounts[site.url] ?? 0);
  const waiting = pending || status === "loading";

  const classes = cn(
    "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold tabular-nums transition-[color,background-color,border-color,box-shadow,transform] duration-200",
    voted
      ? "border-brand bg-brand text-brand-foreground shadow-[0_8px_18px_-10px_var(--brand)]"
      : "border-border bg-background text-foreground hover:border-brand-border hover:bg-brand-soft hover:text-brand",
    className,
  );

  if (preview) {
    return (
      <span aria-hidden="true" className={classes}>
        <ArrowUp className="size-3.5" strokeWidth={2.4} />
        {votes}
      </span>
    );
  }

  const label = voted
    ? `Remove your vote for ${site.name}, ${votes} ${votes === 1 ? "vote" : "votes"}`
    : `Vote for ${site.name}, ${votes} ${votes === 1 ? "vote" : "votes"}`;

  return (
    <button
      type="button"
      aria-pressed={voted}
      aria-label={label}
      aria-busy={pending || undefined}
      disabled={waiting}
      onClick={async () => {
        if (waiting) return;
        setPending(true);
        const result = await toggleVote(site.url);
        setPending(false);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        onVoteChange?.({
          name: site.name,
          voted: result.voted,
          votes: result.votes,
        });
      }}
      className={cn(
        classes,
        "relative z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-95 disabled:cursor-wait disabled:opacity-70",
      )}
    >
      <ArrowUp className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
      <span key={votes} className="vote-count-pop inline-block">
        {votes}
      </span>
    </button>
  );
}
