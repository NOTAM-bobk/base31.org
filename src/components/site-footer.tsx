import { Link } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { RuixenGradientFooter, type Stop } from "@/components/ui/ruixen-gradient-footer";
import { categories } from "@/data/categories";

const footerStops: Stop[] = [
  { offset: 0, color: "#100b22" },
  { offset: 0.18, color: "#3b1fd6" },
  { offset: 0.36, color: "#6d4aff" },
  { offset: 0.52, color: "#a98cff" },
  { offset: 0.66, color: "#d9ffe8" },
  { offset: 0.82, color: "#5ce3a5" },
  { offset: 1, color: "#5ce3a500" },
];

const marqueeCategories = categories.map((category) => category.name);

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:decoration-white/50 focus-visible:underline-offset-4"
    >
      {children}
    </a>
  );
}

export function SiteFooter() {
  return (
    <RuixenGradientFooter
      gradientHeight="24vh"
      minReveal={0.0001}
      blur={17}
      peak={0.92}
      valley={0.42}
      stops={footerStops}
      className="relative isolate overflow-hidden border-t border-white/10 bg-[#100b22] text-white"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-[12%] size-[30rem] rounded-full bg-brand/30 blur-[110px]" />
        <div className="absolute -top-24 right-[8%] size-[24rem] rounded-full bg-emerald-400/15 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.22] [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_55%)]" />
      </div>

      <div className="relative z-10">
        <div className="mx-auto w-full max-w-6xl px-6 pt-14 sm:px-10 sm:pt-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/70 backdrop-blur-sm">
                <span className="relative flex size-1.5" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300/60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-300" />
                </span>
                For the curious web
              </p>

              <h2 className="mt-5 max-w-xl text-balance font-display text-[2.4rem] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-5xl lg:text-[3.4rem]">
                The best corner of the web is the one you haven&apos;t clicked yet.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-white/65 sm:text-[15px]">
                Newbase is a hand-picked index of small, strange and genuinely useful sites. Add
                yours, or wander through what&apos;s new.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/submit"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#141024] transition-[background-color,transform,scale] duration-200 hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#100b22] motion-safe:active:scale-95"
                >
                  Submit your site
                  <ArrowUpRight
                    className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Link>
                <a
                  href="/#all-sites"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-white/85 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#100b22]"
                >
                  Explore all sites
                </a>
              </div>
            </div>

            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:pt-2"
            >
              <div>
                <h3 className="text-[13px] font-semibold text-white">Explore</h3>
                <ul className="mt-3">
                  <li>
                    <Link
                      to="/"
                      search={{}}
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Discover
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/"
                      search={{ tab: 1 }}
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Rank
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/categories"
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Categories
                    </Link>
                  </li>
                  <li>
                    <FooterLink href="/#all-sites">All sites</FooterLink>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[13px] font-semibold text-white">Collections</h3>
                <ul className="mt-3">
                  {[
                    { label: "Games & puzzles", slug: "games" as const },
                    { label: "Quizzes & tests", slug: "quizzes" as const },
                    { label: "Printables & paper craft", slug: "printables" as const },
                    { label: "Community & social", slug: "community" as const },
                  ].map((item) => (
                    <li key={item.slug}>
                      <Link
                        to="/categories/$slug"
                        params={{ slug: item.slug }}
                        className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-[13px] font-semibold text-white">Newbase</h3>
                <ul className="mt-3 grid grid-cols-2 gap-x-6 sm:block">
                  <li>
                    <Link
                      to="/submit"
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Submit a site
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/"
                      search={{ tab: 4 }}
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Your profile
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/blog"
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/"
                      search={{ tab: 3 }}
                      className="inline-flex min-h-9 items-center text-sm text-white/65 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
                    >
                      Games
                    </Link>
                  </li>
                </ul>
              </div>
            </nav>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="footer-marquee relative mt-14 overflow-hidden border-y border-white/10 py-4"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#100b22] to-transparent sm:w-28" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#100b22] to-transparent sm:w-28" />
          <div className="footer-marquee-track">
            {[0, 1].map((group) => (
              <ul
                key={group}
                className={
                  group === 1
                    ? "footer-marquee-group footer-marquee-duplicate flex shrink-0 items-center gap-8 pr-8"
                    : "footer-marquee-group flex shrink-0 items-center gap-8 pr-8"
                }
              >
                {marqueeCategories.map((name) => (
                  <li key={name} className="flex shrink-0 items-center gap-8 whitespace-nowrap">
                    <span className="font-display text-lg font-medium tracking-[-0.02em] text-white/55 sm:text-xl">
                      {name}
                    </span>
                    <Sparkles className="size-4 shrink-0 text-emerald-300/70" strokeWidth={1.8} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
          <div className="flex flex-col gap-4 py-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Newbase. Made for the curious web.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link
                to="/privacy"
                className="inline-flex min-h-9 items-center transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
              >
                Privacy
              </Link>
              <Link
                to="/terms"
                className="inline-flex min-h-9 items-center transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
              >
                Terms
              </Link>
              <Link
                to="/cookies"
                className="inline-flex min-h-9 items-center transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
              >
                Cookies
              </Link>
              <Link
                to="/guidelines"
                className="inline-flex min-h-9 items-center transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
              >
                Guidelines
              </Link>
              <button
                type="button"
                onClick={() => {
                  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                Back to top
                <ArrowUp className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div aria-hidden="true" className="overflow-hidden pb-2 pt-4">
            <p className="pointer-events-none select-none whitespace-nowrap text-center font-display text-[clamp(3.9rem,18vw,13.5rem)] font-extrabold leading-[0.75] tracking-[-0.075em] text-white">
              Newbase<span className="text-[#8cffb5]">.</span>
            </p>
          </div>
        </div>
      </div>
    </RuixenGradientFooter>
  );
}
