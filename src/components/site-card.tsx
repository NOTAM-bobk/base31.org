import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { categoryVisuals } from "@/components/category-visuals";
import { getCategoryForSite } from "@/data/categories";
import type { Site } from "@/data/sites";
import { cn } from "@/lib/utils";

export function siteHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function SiteCard({ site }: { site: Site }) {
  const [faviconFailed, setFaviconFailed] = useState(false);
  const category = getCategoryForSite(site);
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const host = siteHost(site.url);
  const initial = site.name.trim().charAt(0).toUpperCase() || "?";
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;

  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="flex items-start gap-3">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-white shadow-sm">
          {faviconFailed ? (
            <span
              className={cn(
                "font-display text-lg leading-none",
                visual?.iconClass ?? "text-foreground/70",
              )}
              aria-hidden
            >
              {initial}
            </span>
          ) : (
            <img
              src={faviconUrl}
              alt=""
              width={24}
              height={24}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="size-6 rounded-[3px] object-contain"
              onError={() => setFaviconFailed(true)}
            />
          )}
          {visual ? (
            <span
              className={cn(
                "absolute -right-1 -top-1 size-2 rounded-full ring-2 ring-card",
                visual.dotClass,
              )}
              aria-hidden
            />
          ) : null}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground">
            {site.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{host}</p>
        </div>

        <ArrowUpRight
          className="mt-0.5 size-4 shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.6}
          aria-hidden
        />
      </div>

      {site.description ? (
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
          {site.description}
        </p>
      ) : null}

      <div className="mt-auto flex items-center gap-2 pt-3">
        {category && visual ? (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium",
              visual.chipClass,
            )}
          >
            <span className={cn("size-1 rounded-full", visual.dotClass)} aria-hidden />
            {category.name}
          </span>
        ) : null}
        <span className="sr-only">(opens in a new tab)</span>
      </div>
    </a>
  );
}
