import { ArrowUpRight, Globe2, ImageOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { categoryVisuals } from "@/components/category-visuals";
import { CopyLinkButton } from "@/components/copy-link-button";
import { SiteFavicon } from "@/components/site-favicon";
import { VoteButton } from "@/components/vote-button";
import { getCategoriesForSite, getCategoryForSite } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { screenshotProxyUrl } from "@/lib/image-proxy";
import { siteHost } from "@/lib/site-url";
import { pricingLabel } from "@/lib/submission-fields";
import { cn } from "@/lib/utils";

const FALLBACK_VISUAL = {
  icon: Globe2,
  coverClass:
    "from-stone-100 via-white to-red-50 dark:from-stone-900 dark:via-stone-900 dark:to-red-950/30",
  solidClass: "bg-brand",
  dotClass: "bg-brand",
  iconClass: "text-foreground/70",
};

type CoverStatus = "idle" | "loading" | "loaded" | "failed";

function SiteCoverFallback({
  site,
  host,
  visual,
  showUnavailable,
}: {
  site: DirectorySite;
  host: string;
  visual: (typeof categoryVisuals)[keyof typeof categoryVisuals] | undefined;
  showUnavailable: boolean;
}) {
  const Icon = visual?.icon ?? FALLBACK_VISUAL.icon;

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(28,25,23,0.2)_1px,transparent_1px)] [background-size:12px_12px] [mask-image:linear-gradient(to_bottom,black,transparent_88%)] dark:[background-image:radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)]" />
      <div className="relative flex h-full flex-col items-center justify-center px-6 pb-1 text-center">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-[12px] text-white shadow-[0_8px_18px_-12px_rgba(28,25,23,0.6)] sm:size-11",
            visual?.solidClass ?? FALLBACK_VISUAL.solidClass,
          )}
        >
          <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
        </span>
        <p className="mt-2.5 line-clamp-2 max-w-[15rem] text-[14px] font-semibold leading-snug tracking-[-0.01em] text-foreground sm:text-[15px]">
          {site.name || "Your site"}
        </p>
        <p className="mt-1 max-w-[14rem] truncate text-[11px] font-medium text-muted-foreground">
          {host || "your-site.com"}
        </p>
      </div>
      {showUnavailable ? (
        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/85 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
          <ImageOff className="size-3" strokeWidth={2} aria-hidden="true" />
          Preview unavailable
        </span>
      ) : null}
    </div>
  );
}

export function SiteCover({ site, host }: { site: DirectorySite; host: string }) {
  const category = getCategoryForSite(site);
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const screenshotUrl = site.url ? screenshotProxyUrl(site.url) : "";
  const [status, setStatus] = useState<CoverStatus>(screenshotUrl ? "loading" : "idle");
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setStatus(screenshotUrl ? "loading" : "idle");
  }, [screenshotUrl]);

  // Catch screenshots that finished loading or failed before hydration.
  useEffect(() => {
    if (!screenshotUrl || status === "idle" || status === "failed") return;
    const image = imageRef.current;
    if (!image || !image.complete) return;
    setStatus(image.naturalWidth > 0 ? "loaded" : "failed");
  }, [screenshotUrl, status]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative aspect-[16/9] overflow-hidden rounded-[13px] border border-border/70 bg-gradient-to-br",
        visual?.coverClass ?? FALLBACK_VISUAL.coverClass,
      )}
    >
      <SiteCoverFallback
        site={site}
        host={host}
        visual={visual}
        showUnavailable={status === "failed"}
      />
      {screenshotUrl && status !== "failed" ? (
        <img
          ref={imageRef}
          key={screenshotUrl}
          src={screenshotUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
          className={cn(
            "absolute inset-0 size-full object-cover object-top transition-[opacity,transform] duration-500 ease-out motion-safe:group-hover/card:scale-[1.02]",
            status === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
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
  const siteCategories = getCategoriesForSite(site);
  const category = siteCategories[0];
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const extraCategories = Math.max(0, siteCategories.length - 1);
  const host = siteHost(site.url);
  const isLiveLink = !preview && Boolean(site.url);

  return (
    <article
      className={cn(
        "group/card relative flex h-full w-full min-w-0 flex-col rounded-[20px] border border-border/90 bg-card p-2 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_14px_30px_-26px_rgba(28,25,23,0.4)] transition-[border-color,box-shadow] duration-200 ease-out hover:border-brand-border/70 hover:shadow-[0_18px_36px_-28px_rgba(220,38,38,0.35)]",
        className,
      )}
    >
      <SiteCover site={site} host={host} />

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
        <div className="flex items-start gap-2.5">
          <SiteFavicon
            name={site.name || "Your site"}
            url={site.url}
            fetchFavicon={!preview || Boolean(site.url)}
            className="size-11 rounded-[12px] border border-border bg-white shadow-[0_4px_10px_-8px_rgba(28,25,23,0.35)]"
            imageClassName="size-6 rounded-[4px]"
            initialClassName={cn("text-lg", visual?.iconClass ?? FALLBACK_VISUAL.iconClass)}
          />

          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
              {isLiveLink ? (
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[20px] focus-visible:after:ring-2 focus-visible:after:ring-brand focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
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
                <span className="shrink-0 rounded-md border border-border bg-muted/60 px-1.5 py-px text-[10px] font-medium text-muted-foreground">
                  {pricingLabel(site.pricing)}
                </span>
              ) : null}
            </p>
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-1">
            <VoteButton site={site} preview={preview} className="-mt-0.5" />
            {isLiveLink ? (
              <CopyLinkButton url={site.url} name={site.name} className="-mt-0.5" />
            ) : null}
          </div>
        </div>

        {site.description ? (
          <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">
            {site.description}
          </p>
        ) : null}

        {site.maker || site.makerUrl || site.language || site.launchYear ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-muted-foreground">
            {site.maker ? (
              <span className="min-w-0 max-w-full truncate">By {site.maker}</span>
            ) : null}
            {site.makerUrl ? (
              <a
                href={site.makerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 rounded-sm underline decoration-border underline-offset-2 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Maker site
              </a>
            ) : null}
            {site.language ? <span>{site.language}</span> : null}
            {site.launchYear ? <span>Since {site.launchYear}</span> : null}
          </div>
        ) : null}

        {site.tags && site.tags.length > 0 ? (
          <ul aria-label="Tags" className="mt-2.5 flex flex-wrap gap-1">
            {site.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="rounded-md bg-muted/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                #{tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="min-h-4 flex-1" />

        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
          <span
            className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground"
            title={
              siteCategories.length > 0
                ? siteCategories.map((item) => item.name).join(", ")
                : undefined
            }
          >
            <span
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                visual?.dotClass ?? FALLBACK_VISUAL.dotClass,
              )}
              aria-hidden="true"
            />
            <span className="truncate">{category?.name ?? "Just added"}</span>
            {extraCategories > 0 ? (
              <span className="shrink-0 rounded-md bg-muted px-1.5 py-px text-[10px] font-semibold text-muted-foreground">
                +{extraCategories}
              </span>
            ) : null}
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
