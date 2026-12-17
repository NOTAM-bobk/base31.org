import { Link } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";
import { LaunchBadgesMarquee } from "@/components/launch-badges-marquee";
import { LaunchTimer } from "@/components/launch-timer";
import { NewsletterForm } from "@/components/newsletter-form";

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
    <footer className="border-t border-border bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-12">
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

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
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

      <LaunchBadgesMarquee />
    </footer>
  );
}

export default SiteFooter;
