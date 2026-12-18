import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type LaunchBadge = {
  name: string;
  href: string;
  image: string;
  alt: string;
  width: number;
  height: number;
  imageClassName: string;
  title?: string;
  rel?: string;
};

const launchBadges: LaunchBadge[] = [
  {
    name: "VibeCodingList",
    href: "https://vibecodinglist.com/projects/base31-org?utm_source=vcl_badge&utm_medium=builder_site&utm_campaign=listed_badge&utm_content=base31-org",
    image: "https://vibecodinglist.com/assets/embed-widget/featured-on-badge-dark.png",
    alt: "Featured on VibeCodingList",
    width: 200,
    height: 51,
    imageClassName: "h-[51px] w-auto",
  },
  {
    name: "SumoDir",
    href: "https://sumodir.com",
    image: "/badges/sumodir-badge.png",
    alt: "Featured on SumoDir",
    width: 200,
    height: 54,
    imageClassName: "h-[54px] w-auto",
  },
  {
    name: "DanielLaunches",
    href: "https://daniellaunches.com",
    image: "/badges/daniellaunches-badge.svg",
    alt: "Featured on DanielLaunches",
    width: 220,
    height: 48,
    imageClassName: "h-12 w-auto",
  },
  {
    name: "FrogDR",
    href: "https://frogdr.com/base31.org?utm_source=base31.org",
    image: "https://frogdr.com/base31.org/badge-white.svg",
    alt: "Monitor your Domain Rating with FrogDR",
    width: 250,
    height: 54,
    imageClassName: "h-[54px] w-auto",
  },
  {
    name: "Startup Benchmarks",
    href: "https://startupbenchmarks.com/product/base31-org",
    image: "https://startupbenchmarks.com/assets/images/badge.png",
    alt: "Listed on Startup Benchmarks",
    width: 265,
    height: 54,
    imageClassName: "h-[54px] w-auto",
  },
  {
    name: "Aura++",
    href: "https://auraplusplus.com/projects/base31-indie-web-directory",
    image: "https://auraplusplus.com/images/badges/featured-on-light.svg",
    alt: "Featured on Aura++",
    width: 150,
    height: 44,
    imageClassName: "h-11 w-auto",
    title: "View this project on Aura++",
  },
  {
    name: "OpenHunts",
    href: "https://openhunts.com",
    image: "https://cdn.openhunts.com/badges/club.webp",
    alt: "OpenHunts Club Member",
    width: 486,
    height: 105,
    imageClassName: "h-auto w-[195px]",
    title: "OpenHunts Club",
  },
  {
    name: "aihuntlist",
    href: "https://aihuntlist.com/tool/discoverrank",
    image: "https://aihuntlist.com/badge-light.svg",
    alt: "Featured on aihuntlist.com",
    width: 200,
    height: 54,
    imageClassName: "h-[54px] w-auto",
    rel: "noopener noreferrer",
  },
  {
    name: "Uno Directory",
    href: "https://uno.directory",
    image: "https://uno.directory/uno-directory.svg",
    alt: "Listed on Uno Directory",
    width: 120,
    height: 30,
    imageClassName: "h-[30px] w-[120px]",
    rel: "noopener",
  },
];

// Each group is wider than a 4K viewport, so the loop never shows a gap.
const SETS_PER_GROUP = 10;

type LaunchBadgeLinkProps = {
  badge: LaunchBadge;
  interactive: boolean;
};

function LaunchBadgeLink({ badge, interactive }: LaunchBadgeLinkProps) {
  return (
    <a
      href={badge.href}
      target="_blank"
      title={badge.title}
      rel={badge.rel ?? (interactive ? "dofollow noopener" : "noopener")}
      tabIndex={interactive ? undefined : -1}
      aria-hidden={interactive ? undefined : true}
      onMouseDown={interactive ? undefined : (event) => event.preventDefault()}
      className="inline-flex shrink-0 items-center rounded-[14px] transition-[translate,filter] duration-200 hover:-translate-y-0.5 hover:brightness-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-muted motion-reduce:hover:translate-y-0"
    >
      <img
        src={badge.image}
        alt={interactive ? badge.alt : ""}
        width={badge.width}
        height={badge.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn("block select-none", badge.imageClassName)}
      />
    </a>
  );
}

export function LaunchBadgesMarquee() {
  const [paused, setPaused] = useState(false);
  const pauseLabel = paused ? "Resume scrolling launch badges" : "Pause scrolling launch badges";

  return (
    <section aria-labelledby="launch-badges-label" className="border-t border-border bg-muted">
      <div className="flex flex-col sm:flex-row sm:items-stretch">
        <div className="flex items-center justify-between gap-3 bg-foreground px-4 py-2.5 text-background sm:shrink-0 sm:justify-start sm:border-r sm:border-background/15 sm:px-6 sm:py-0 lg:px-8">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
            </span>
            <span
              id="launch-badges-label"
              className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] sm:text-xs"
            >
              Launched on
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
            aria-label={pauseLabel}
            className="launch-marquee-toggle inline-flex items-center gap-1.5 rounded-full border border-background/20 px-3 py-1.5 text-[11px] font-semibold text-background/85 transition-colors hover:bg-background/10 hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-foreground sm:hidden"
          >
            {paused ? (
              <Play className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Pause className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            )}
            {paused ? "Play" : "Pause"}
          </button>
        </div>

        <div
          className="launch-marquee relative min-w-0 flex-1 overflow-hidden"
          data-paused={paused ? "true" : "false"}
        >
          <div className="launch-marquee-track">
            <div className="launch-marquee-group">
              {Array.from({ length: SETS_PER_GROUP }, (_, index) => (
                <div
                  key={index}
                  className="launch-marquee-set"
                  data-first={index === 0 ? "true" : "false"}
                >
                  {launchBadges.map((badge) => (
                    <LaunchBadgeLink key={badge.name} badge={badge} interactive={index === 0} />
                  ))}
                </div>
              ))}
            </div>

            <div className="launch-marquee-group" data-clone="true" aria-hidden="true">
              {Array.from({ length: SETS_PER_GROUP }, (_, index) => (
                <div key={index} className="launch-marquee-set">
                  {launchBadges.map((badge) => (
                    <LaunchBadgeLink key={badge.name} badge={badge} interactive={false} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          aria-label={pauseLabel}
          className="launch-marquee-toggle hidden shrink-0 items-center justify-center gap-2 border-l border-border px-5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:inline-flex"
        >
          {paused ? (
            <Play className="size-4" strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Pause className="size-4" strokeWidth={2.2} aria-hidden="true" />
          )}
          <span className="text-xs font-semibold">{paused ? "Play" : "Pause"}</span>
        </button>
      </div>
    </section>
  );
}

export default LaunchBadgesMarquee;
