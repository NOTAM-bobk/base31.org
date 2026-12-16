import { Link } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";

const legalLinks = [
  { label: "Privacy", to: "/privacy" as const },
  { label: "Terms", to: "/terms" as const },
  { label: "Cookies", to: "/cookies" as const },
  { label: "Guidelines", to: "/guidelines" as const },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p>© 2026 Newbase.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {legalLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="inline-flex min-h-8 items-center rounded-md transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {link.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
            }}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Back to top
            <ArrowUp className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
