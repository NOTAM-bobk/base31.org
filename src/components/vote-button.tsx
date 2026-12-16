import { ArrowUp } from "lucide-react";
import { getBaseVotes, type DirectorySite } from "@/data/rank";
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
  className,
  onVoteChange,
}: {
  site: DirectorySite;
  preview?: boolean;
  className?: string;
  onVoteChange?: (change: VoteChange) => void;
}) {
  const { votedUrls } = useDirectory();
  const voted = !preview && votedUrls.includes(site.url);
  const votes = preview ? 0 : getBaseVotes(site) + (voted ? 1 : 0);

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
    ? `Remove your vote for ${site.name}, ${votes} votes`
    : `Vote for ${site.name}, ${votes} votes`;

  return (
    <button
      type="button"
      aria-pressed={voted}
      aria-label={label}
      onClick={() => {
        const nextVoted = toggleVote(site.url);
        onVoteChange?.({
          name: site.name,
          voted: nextVoted,
          votes: getBaseVotes(site) + (nextVoted ? 1 : 0),
        });
      }}
      className={cn(
        classes,
        "relative z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-95",
      )}
    >
      <ArrowUp className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
      <span key={votes} className="vote-count-pop inline-block">
        {votes}
      </span>
    </button>
  );
}
