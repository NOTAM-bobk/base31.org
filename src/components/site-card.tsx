import { ArrowUpRight, Globe2 } from "lucide-react";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteFavicon } from "@/components/site-favicon";
import { VoteButton } from "@/components/vote-button";
import { getCategoryForSite } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { siteHost } from "@/lib/site-url";
import { pricingLabel } from "@/lib/submission-fields";
import { cn } from "@/lib/utils";

const FALLBACK_VISUAL = {
  icon: Globe2,
  coverClass:
    "from-violet-200 via-sky-50 to-emerald-100 dark:from-violet-950 dark:via-slate-900 dark:to-emerald-950",
  solidClass: "bg-brand",
  dotClass: "bg-brand",
  iconClass: "text-brand",
};

function SiteCover({ site, host }: { site: DirectorySite; host: string }) {
  const category = getCategoryForSite(site);
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const Icon = visual?.icon ?? FALLBACK_VISUAL.icon;
  const displayHost = host || "your-site.com";
  const solidClass = visual?.solidClass ?? FALLBACK_VISUAL.solidClass;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative aspect-[16/9] overflow-hidden rounded-[16px] border border-slate-900/[0.06] bg-gradient-to-br",
        visual?.coverClass ?? FALLBACK_VISUAL.coverClass,
      )}
    >
      <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(15,23,42,0.28)_1px,transparent_1px)] [background-size:12px_12px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)] dark:[background-image:radial-gradient(rgba(255,255,255,0.24)_1px,transparent_1px)]" />
      <div className="absolute -right-10 -top-14 size-36 rounded-full bg-white/45 blur-2xl dark:bg-white/10" />
      <div className="absolute left-3.5 top-2.5 flex size-6 items-center justify-center rounded-lg bg-white/60 text-slate-900/65 shadow-sm ring-1 ring-white/50 backdrop-blur-sm dark:bg-white/10 dark:text-white/75 dark:ring-white/10">
        <Icon className="size-3.5" strokeWidth={2} />
      </div>

      <div className="absolute inset-x-3.5 bottom-0 top-9 overflow-hidden rounded-t-[14px] border border-b-0 border-slate-900/10 bg-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover/card:-translate-y-1">
        <div className="flex h-7 items-center gap-1.5 border-b border-slate-900/[0.06] bg-slate-50/90 px-2.5">
          <span className="size-1.5 rounded-full bg-rose-400" />
          <span className="size-1.5 rounded-full bg-amber-400" />
          <span className="size-1.5 rounded-full bg-emerald-400" />
          <span className="mx-1 flex h-4 min-w-0 flex-1 items-center justify-center truncate rounded-full bg-white px-2 text-[9px] font-medium text-slate-500 ring-1 ring-slate-900/[0.05]">
            {displayHost}
          </span>
          <span className="w-4 shrink-0" />
        </div>

        <div className="flex gap-2.5 px-3 pb-3 pt-2.5 sm:gap-3 sm:px-3.5 sm:pt-3">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-[9px] text-xs font-bold text-white shadow-sm sm:size-9 sm:text-[13px]",
              solidClass,
            )}
          >
            <Icon className="size-4" strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="truncate text-[12px] font-semibold leading-tight tracking-[-0.02em] text-slate-900 sm:text-[13px]">
              {site.name || "Your site"}
            </p>
            <div className="mt-2 h-1.5 w-11/12 rounded-full bg-slate-200" />
            <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-slate-100" />
          </div>
        </div>

        <div className="mt-2 grid h-9 grid-cols-3 gap-2 px-3 sm:px-3.5">
          <span className={cn("rounded-[8px] opacity-80", solidClass)} />
          <span className="rounded-[8px] bg-slate-100" />
          <span className="rounded-[8px] bg-slate-50 ring-1 ring-slate-900/[0.04]" />
        </div>
      </div>
    </div>
  );
}

export function SiteCard({
  site,
  preview = false,
  className,
}: {
  site: DirectorySite;
  preview?: boolean;
  className?: string;
}) {
  const category = getCategoryForSite(site);
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const host = siteHost(site.url);
  const isLiveLink = !preview && Boolean(site.url);

  return (
    <article
      className={cn(
        "group/card relative flex h-full flex-col rounded-[22px] border border-border/80 bg-card p-2 shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_16px_40px_-32px_rgba(21,19,30,0.5)] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:border-brand-border/70 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_24px_50px_-30px_rgba(91,46,255,0.38)] motion-safe:hover:-translate-y-1",
        className,
      )}
    >
      <SiteCover site={site} host={host} />

      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-3.5">
        <div className="flex items-start gap-3">
          <SiteFavicon
            name={site.name || "Your site"}
            url={site.url}
            fetchFavicon={!preview || Boolean(site.url)}
            className="size-11 rounded-[13px] border border-border bg-white shadow-[0_6px_14px_-8px_rgba(21,19,30,0.35)]"
            imageClassName="size-6 rounded-[4px]"
            initialClassName={cn("text-lg", visual?.iconClass ?? FALLBACK_VISUAL.iconClass)}
          />

          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
              {isLiveLink ? (
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[22px] focus-visible:after:ring-2 focus-visible:after:ring-brand focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
                >
                  {site.name}
                </a>
              ) : (
                site.name || "Your site"
              )}
            </h3>
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <span className="truncate">{host || "your-site.com"}</span>
              {site.pricing ? (
                <span className="shrink-0 rounded-full border border-border bg-muted/60 px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                  {pricingLabel(site.pricing)}
                </span>
              ) : null}
            </p>
          </div>

          <VoteButton site={site} preview={preview} className="-mr-0.5 -mt-0.5" />
        </div>

        {site.description ? (
          <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">
            {site.description}
          </p>
        ) : null}

        {site.tags && site.tags.length > 0 ? (
          <ul aria-label="Tags" className="mt-2.5 flex flex-wrap gap-1">
            {site.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-muted/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                #{tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="min-h-4 flex-1" />

        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                visual?.dotClass ?? FALLBACK_VISUAL.dotClass,
              )}
              aria-hidden="true"
            />
            <span className="truncate">{category?.name ?? "Just added"}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground/80 transition-colors group-hover/card:text-brand">
            {preview ? "Preview" : "Visit site"}
            <ArrowUpRight
              className="size-3.5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/card:-translate-y-0.5 motion-safe:group-hover/card:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
