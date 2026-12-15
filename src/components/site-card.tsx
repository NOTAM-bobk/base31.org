import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { categoryVisuals } from "@/components/category-visuals";
import { getCategoryForSite } from "@/data/categories";
import type { Site } from "@/data/sites";
import { faviconProxyUrl } from "@/lib/image-proxy";
import { cn } from "@/lib/utils";

export function siteHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

type FaviconStage = "primary" | "fallback" | "failed";

export function SiteCard({ site }: { site: Site }) {
  const [faviconStage, setFaviconStage] = useState<FaviconStage>("primary");
  const imageRef = useRef<HTMLImageElement>(null);
  const category = getCategoryForSite(site);
  const visual = category ? categoryVisuals[category.slug] : undefined;
  const host = siteHost(site.url);
  const initial = site.name.trim().charAt(0).toUpperCase() || "?";
  const faviconUrl = faviconProxyUrl(host, faviconStage === "fallback");

  const handleFaviconError = () => {
    setFaviconStage((stage) => (stage === "primary" ? "fallback" : "failed"));
  };

  // Catch images that failed before hydration attached the error handler.
  useEffect(() => {
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) handleFaviconError();
  });

  return (
    <div className="group/site flex h-full flex-col">
      <a
        href={site.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full flex-1 flex-col rounded-xl border border-border bg-card p-4 transition-[border-color,box-shadow,transform,translate,scale] duration-300 ease-out hover:border-foreground/20 hover:shadow-[0_14px_34px_-18px_rgb(0_0_0/0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.995]"
      >
        <div className="flex items-start gap-3">
          <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white shadow-sm">
            {faviconStage === "failed" ? (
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
                key={faviconStage}
                ref={imageRef}
                src={faviconUrl}
                alt=""
                width={24}
                height={24}
                loading="lazy"
                decoding="async"
                className="image-fade-in size-6 rounded-[3px] object-contain"
                onError={handleFaviconError}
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
            className="mt-0.5 size-4 shrink-0 text-muted-foreground/70 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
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
          <span className="sr-only">(opens in a new tab)</span>
        </div>
      </a>

      {category ? (
        <p className="mt-2 px-1.5 text-xs font-light leading-none text-muted-foreground/75 transition-colors duration-200 group-hover/site:text-muted-foreground">
          {category.name}
        </p>
      ) : null}
    </div>
  );
}
