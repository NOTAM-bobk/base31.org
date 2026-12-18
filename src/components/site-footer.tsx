import type { CSSProperties } from "react";
import { LaunchBadgesMarquee } from "@/components/launch-badges-marquee";
import { LaunchTimer } from "@/components/launch-timer";
import { NewsletterForm } from "@/components/newsletter-form";
import {
  DoodleCrewFooter,
  type FooterColumn,
  type FooterLink,
} from "@/components/ui/doodle-crew-footer";

const columns: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "Discover", href: "/" },
      { label: "Categories", href: "/categories" },
      { label: "All sites", href: "/#all-sites" },
      { label: "Promising directories", href: "/#promising-directories" },
    ],
  },
  {
    title: "Play",
    links: [
      { label: "Games & puzzles", href: "/categories/games" },
      { label: "Kids & family", href: "/categories/kids" },
      { label: "Music & media", href: "/categories/media" },
    ],
  },
  {
    title: "Create",
    links: [
      { label: "AI tools", href: "/categories/ai-tools" },
      { label: "Creative & design", href: "/categories/design" },
      { label: "Tech & software", href: "/categories/developer" },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Directories", href: "/categories/directories" },
      { label: "Productivity", href: "/categories/productivity" },
      { label: "Health & reflection", href: "/categories/wellbeing" },
      { label: "Submit a site", href: "/submit" },
      { label: "Badge", href: "/badge" },
    ],
  },
];

const legalLinks: FooterLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
  { label: "Guidelines", href: "/guidelines" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Copyright", href: "/copyright" },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Editorial Policy", href: "/editorial-policy" },
  { label: "Sitemap", href: "/sitemap.xml" },
];

export function SiteFooter() {
  return (
    <DoodleCrewFooter
      wordmark="BASE31"
      brand="base31.org"
      blurb="A living index of the new web. Find fresh sites, or publish your own."
      kicker="Newsletter"
      tagline="Fresh sites in your inbox"
      columns={columns}
      legal={legalLinks}
      copyright={
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>© 2026 base31.org.</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            <span>
              Launched <LaunchTimer /> ago
            </span>
          </span>
        </span>
      }
      topAction={
        <a
          href="/#all-sites"
          className="dcf-btn is-outline dcf-pop"
          style={{ "--d": "160ms" } as CSSProperties}
        >
          Browse all sites
        </a>
      }
      afterBar={<LaunchBadgesMarquee />}
    >
      <p className="dcf-sub">Get the best new finds in your inbox, once a week.</p>
      <div className="dcf-newsletter">
        <NewsletterForm />
      </div>
    </DoodleCrewFooter>
  );
}

export default SiteFooter;
