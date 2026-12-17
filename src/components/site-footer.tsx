import { Link } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";
import { LaunchBadgesMarquee } from "@/components/launch-badges-marquee";
import { LaunchTimer } from "@/components/launch-timer";
import { NewsletterForm } from "@/components/newsletter-form";
import { RuixenGradientFooter } from "@/components/ui/ruixen-gradient-footer";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Discover", to: "/" as const },
      { label: "Categories", to: "/categories" as const },
      { label: "All sites", to: "/" as const, hash: "all-sites" },
      {
        label: "Promising directories",
        to: "/" as const,
        hash: "promising-directories",
      },
    ],
  },
  {
    title: "Play",
    links: [
      { label: "Games & puzzles", to: "/categories/$slug" as const, params: { slug: "games" } },
      { label: "Kids & family", to: "/categories/$slug" as const, params: { slug: "kids" } },
      { label: "Music & media", to: "/categories/$slug" as const, params: { slug: "media" } },
    ],
  },
  {
    title: "Create",
    links: [
      { label: "AI tools", to: "/categories/$slug" as const, params: { slug: "ai-tools" } },
      {
        label: "Creative & design",
        to: "/categories/$slug" as const,
        params: { slug: "design" },
      },
      {
        label: "Tech & software",
        to: "/categories/$slug" as const,
        params: { slug: "developer" },
      },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Directories", to: "/categories/$slug" as const, params: { slug: "directories" } },
      {
        label: "Productivity",
        to: "/categories/$slug" as const,
        params: { slug: "productivity" },
      },
      {
        label: "Health & reflection",
        to: "/categories/$slug" as const,
        params: { slug: "wellbeing" },
      },
      { label: "Submit a site", to: "/submit" as const },
      { label: "Badge", to: "/badge" as const },
    ],
  },
];

const legalLinks = [
  { label: "Privacy", to: "/privacy" as const },
  { label: "Terms", to: "/terms" as const },
  { label: "Cookies", to: "/cookies" as const },
  { label: "Guidelines", to: "/guidelines" as const },
  { label: "Disclaimer", to: "/disclaimer" as const },
  { label: "Copyright", to: "/copyright" as const },
  { label: "Accessibility", to: "/accessibility" as const },
  { label: "Editorial Policy", to: "/editorial-policy" as const },
];

const linkClass =
  "inline-flex min-h-8 items-center rounded-md transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SiteFooter() {
  return (
    <RuixenGradientFooter
      gradientHeight="40vh"
      minReveal={0.1}
      className="base31-footer-shade relative isolate overflow-hidden border-t border-border/70"
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-14 sm:px-10 sm:pt-16">
        <div className="grid gap-8 border-b border-border/70 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
              Newsletter
            </p>
            <h2 className="mt-3 font-display text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[2.35rem]">
              Fresh sites in your inbox
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Get the best new finds in your inbox, once a week.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="grid gap-10 border-b border-border/70 py-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-foreground">
              <img src="/icon.svg" alt="" className="size-5 rounded-[5px]" />
              <span className="font-mono text-sm uppercase tracking-widest">base31.org</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A living index of the new web. Find fresh sites, or publish your own.
            </p>
            <Link
              to="/"
              hash="all-sites"
              className="mt-6 inline-flex h-9 items-center rounded-md bg-foreground px-4 font-mono text-xs uppercase tracking-wider text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Browse all sites
            </Link>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-10 font-mono text-xs uppercase tracking-wider sm:grid-cols-4 lg:col-span-4"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-foreground">{column.title}</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {"params" in link ? (
                        <Link
                          to={link.to}
                          params={link.params}
                          className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          {link.label}
                        </Link>
                      ) : "hash" in link ? (
                        <Link
                          to={link.to}
                          hash={link.hash}
                          className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <Link
                          to={link.to}
                          className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="py-6 text-xs text-muted-foreground">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p>© 2026 base31.org.</p>
              <span aria-hidden="true" className="hidden text-border sm:inline">
                ·
              </span>
              <p className="inline-flex items-center gap-1.5">
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                <span>
                  Launched <LaunchTimer /> ago
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
              }}
              className={`${linkClass} gap-1.5`}
            >
              Back to top
              <ArrowUp className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Legal and site links"
            className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1"
          >
            {legalLinks.map((link) => (
              <Link key={link.to} to={link.to} className={linkClass}>
                {link.label}
              </Link>
            ))}
            <a href="/sitemap.xml" className={linkClass}>
              Sitemap
            </a>
          </nav>
        </div>
      </div>

      <div className="relative z-10">
        <LaunchBadgesMarquee />
      </div>
    </RuixenGradientFooter>
  );
}

export default SiteFooter;
