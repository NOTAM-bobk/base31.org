import { ArrowUpRight, Check, Code2, Copy } from "lucide-react";
import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const BADGE_EMBED_CODE = `<iframe src="${SITE_URL}/badge/embed" title="Listed on ${SITE_NAME}" width="236" height="64" style="border:0;background:transparent" loading="lazy"></iframe>`;

/**
 * Compact "Listed on base31.org" badge. Clicking it opens base31.org in the
 * top window, even when the badge is embedded in an iframe on another site.
 */
export function SiteBadge({ className }: { className?: string }) {
  return (
    <a
      href={SITE_URL}
      target="_top"
      rel="noopener"
      aria-label={`Listed on ${SITE_NAME} — discover new sites`}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-left no-underline shadow-[0_1px_2px_rgba(28,25,23,0.06),0_10px_24px_-18px_rgba(28,25,23,0.45)] transition-[border-color,box-shadow,transform] duration-200 hover:border-brand-border/80 hover:shadow-[0_14px_26px_-18px_rgba(220,38,38,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-[13px] font-bold tracking-[-0.04em] text-background">
        31
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Listed on
        </span>
        <span className="font-display text-[15px] font-semibold tracking-[-0.03em] text-foreground">
          {SITE_NAME}
        </span>
      </span>
      <ArrowUpRight
        className="ml-1 size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-200 group-hover:text-brand motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
        strokeWidth={2}
        aria-hidden="true"
      />
    </a>
  );
}

/**
 * Badge preview plus a copyable iframe snippet. Used on /badge and after a
 * successful submission.
 */
export function SiteBadgeEmbedCard({ className }: { className?: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const copyCode = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(BADGE_EMBED_CODE);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 2200);
    } catch {
      setCopyState("error");
    }
  };

  return (
    <div
      className={cn(
        "rounded-[24px] border border-border bg-card p-5 text-left shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_24px_60px_-48px_rgba(21,19,30,0.5)] sm:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Code2 className="size-4 text-brand" strokeWidth={2} aria-hidden="true" />
            Optional badge for your site
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
            Add a small badge to your site. It links back to {SITE_NAME} in the top window and opens
            in a compact iframe.
          </p>
        </div>
      </div>

      <div className="mt-4 flex min-h-[4.75rem] items-center justify-center rounded-2xl border border-dashed border-border bg-muted/35 px-4 py-3">
        <SiteBadge />
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="badge-embed-code" className="text-xs font-semibold text-foreground">
            Embed code
          </label>
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {copyState === "copied" ? (
              <Check
                className="size-3.5 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.4}
                aria-hidden="true"
              />
            ) : (
              <Copy className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
            )}
            {copyState === "copied" ? "Copied" : "Copy code"}
          </button>
        </div>
        <textarea
          id="badge-embed-code"
          readOnly
          rows={3}
          value={BADGE_EMBED_CODE}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-2 w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 font-mono text-[11px] leading-relaxed text-foreground outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
        />
        <p
          role="status"
          aria-live="polite"
          className={cn(
            "mt-2 text-xs",
            copyState === "error" ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground",
          )}
        >
          {copyState === "copied"
            ? "Copied to your clipboard."
            : copyState === "error"
              ? "Copy did not work here. Select the code and copy it manually."
              : "Paste this where you want the badge to appear. The iframe has no tracking."}
        </p>
      </div>
    </div>
  );
}
