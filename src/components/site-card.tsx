import { ArrowUpRight, Globe2, ImageOff } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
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
    <div className="absolute inset-0 bg-muted/45">
      <div className="relative flex h-full flex-col items-center justify-center px-4 pb-2 text-center">
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-lg text-white",
            visual?.solidClass ?? FALLBACK_VISUAL.solidClass,
          )}
        >
          <Icon className="size-4" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <p className="mt-2 line-clamp-1 max-w-full text-[13px] font-semibold leading-snug text-foreground">
          {site.name || "Your site"}
        </p>
        <p className="mt-0.5 max-w-full truncate text-[11px] text-muted-foreground">
          {host || "your-site.com"}
        </p>
      </div>
      {showUnavailable ? (
        <span className="absolute bottom-1.5 right-2 inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
          <ImageOff className="size-3" strokeWidth={1.9} aria-hidden="true" />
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
      className="relative aspect-[16/9] overflow-hidden rounded-[10px] border border-border/70 bg-muted/45"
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
            "absolute inset-0 size-full object-cover object-top transition-opacity duration-300 ease-out",
            status === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
    </div>
  );
}

export const SiteCard = memo(function SiteCard({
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
  const hasMeta = Boolean(site.maker || site.makerUrl || site.language || site.launchYear);

  return (
    <article
      className={cn(
        "group/card relative flex h-full w-full min-w-0 flex-col rounded-xl border border-border bg-card p-1.5 shadow-[0_1px_2px_rgba(28,25,23,0.03)] transition-[border-color,box-shadow] duration-200 ease-out hover:border-foreground/20 hover:shadow-[0_10px_24px_-20px_rgba(28,25,23,0.35)] dark:shadow-none dark:hover:shadow-none",
        className,
      )}
    >
      <div className="relative">
        <SiteCover site={site} host={host} />
        <div className="absolute right-1.5 top-1.5 z-10 flex items-center gap-1">
          <VoteButton
            site={site}
            preview={preview}
            className="h-8 rounded-lg px-2 text-[11px] shadow-none"
          />
          {isLiveLink ? (
            <CopyLinkButton
              url={site.url}
              name={site.name}
              className="size-8 rounded-lg bg-card/95"
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-2.5">
        <div className="flex items-start gap-2">
          <SiteFavicon
            name={site.name || "Your site"}
            url={site.url}
            fetchFavicon={!preview || Boolean(site.url)}
            className="size-9 rounded-lg border border-border/80 bg-white"
            imageClassName="size-5 rounded-[3px]"
            initialClassName={cn("text-sm", visual?.iconClass ?? FALLBACK_VISUAL.iconClass)}
          />

          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 min-h-9 text-sm font-semibold leading-[1.28] tracking-[-0.01em] text-foreground">
              {isLiveLink ? (
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm outline-none after:absolute after:inset-0 after:z-[1] after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-brand focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
                >
                  {site.name}
                </a>
              ) : (
                site.name || "Your site"
              )}
            </h3>
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="truncate">{host || "your-site.com"}</span>
              {site.pricing ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0">{pricingLabel(site.pricing)}</span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {site.description ? (
          <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-[1.55] text-muted-foreground">
            {site.description}
          </p>
        ) : null}

        {hasMeta ? (
          <div className="mt-2 flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-[11px] font-medium text-muted-foreground">
            {site.maker ? <span className="truncate">By {site.maker}</span> : null}
            {site.makerUrl ? (
              <a
                href={site.makerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 shrink-0 rounded-sm underline decoration-border underline-offset-2 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Maker site
              </a>
            ) : null}
            {site.language ? <span className="shrink-0">{site.language}</span> : null}
            {site.launchYear ? <span className="shrink-0">Since {site.launchYear}</span> : null}
          </div>
        ) : null}

        {site.tags && site.tags.length > 0 ? (
          <ul
            aria-label="Tags"
            className="mt-1.5 truncate whitespace-nowrap text-[11px] text-muted-foreground/85"
          >
            {site.tags.slice(0, 3).map((tag) => (
              <li key={tag} className="mr-1.5 inline last:mr-0">
                #{tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="min-h-3 flex-1" />

        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2">
          <span
            className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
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
            {extraCategories > 0 ? <span className="shrink-0">+{extraCategories}</span> : null}
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-foreground/80 transition-colors group-hover/card:text-brand">
            {preview ? "Preview" : "Visit"}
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
});
