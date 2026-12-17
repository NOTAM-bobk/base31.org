import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  LayoutGrid,
  Mail,
  Trophy,
  Vote,
} from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { LEGAL_CONTACT_EMAIL } from "@/data/legal";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildSeo,
  organizationRef,
  websiteRef,
  type JsonLd,
} from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => {
    const path = "/about";
    const url = absoluteUrl(path);
    const title = "About base31.org — Hand-Picked Website Directory";
    const description =
      "base31.org is a hand-picked index of small, useful and genuinely interesting corners of the web. Learn how it works and how to add your own site.";
    const jsonLd: JsonLd[] = [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: websiteRef(),
        about: organizationRef(),
        publisher: organizationRef(),
        inLanguage: "en",
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About us", path },
      ]),
    ];

    return buildSeo({ title, description, path, jsonLd });
  },
  component: AboutPage,
});

const FACTS = ["Free to browse", "Free to submit", "No account needed"];

const STEPS = [
  {
    title: "Find something new",
    icon: Compass,
    body: "Browse hand-picked rows, the daily Top 10 and clear collections. Cards show a preview of the site, a plain description and the details that matter, so you know what opens before you click.",
  },
  {
    title: "Vote for what you like",
    icon: Vote,
    body: "Each visitor gets one vote per site. Votes count live and decide the Top 10 and the full ranking, so the order comes from people rather than from who shouts loudest.",
  },
  {
    title: "Share your own",
    icon: ArrowUpRight,
    body: "Vote for three sites you like, then submit yours. Add a link, a short description, up to three collections and a few tags. Listing a site is free and takes only a few minutes.",
  },
];

const CHECKS = [
  "It works and the link opens.",
  "It has a clear purpose you can explain in one line.",
  "It is safe to open and honest about what it does.",
  "It is small, useful or simply fun to explore.",
];

const ASIDE_LINK_CLASS =
  "group flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card";

function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      <PageBreadcrumbs items={[{ label: "Home", to: "/" }, { label: "About us" }]} />

      <header className="rise-in mt-6 border-b border-border pb-10 sm:mt-8 sm:pb-12">
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          About us
        </span>
        <h1 className="mt-4 max-w-4xl text-balance font-display text-5xl font-semibold leading-[0.93] tracking-[-0.05em] text-foreground sm:text-6xl lg:text-7xl">
          The web is still full of good corners.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          base31.org is a hand-picked index of small, useful and genuinely interesting websites.
          Find your next favorite tab, back the sites you like, and put your own on the map.
        </p>
        <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
              {fact}
            </li>
          ))}
        </ul>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-14">
        <div className="min-w-0 space-y-12 sm:space-y-14">
          <section aria-labelledby="why-heading">
            <h2
              id="why-heading"
              className="font-display text-3xl font-semibold leading-[0.98] tracking-[-0.04em] text-foreground sm:text-4xl"
            >
              Why base31.org exists
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-[1.8] text-foreground/85 sm:text-base">
              <p>
                Search engines are good at finding what you already know. base31.org is for the
                other part: the typing game a friend mentions, the map quiz you open on a lunch
                break, the tiny tool that does one job well. Those sites are easy to miss and worth
                keeping.
              </p>
              <p>
                Every listing is picked by hand and grouped into a clear collection. There is no
                endless feed and no pay-to-rank placement. Just a shorter path to something worth
                opening.
              </p>
            </div>
            <blockquote className="mt-7 rounded-r-2xl border-l-2 border-brand bg-brand-soft/50 py-4 pl-5 pr-4 font-display text-xl leading-snug tracking-[-0.02em] text-foreground sm:text-2xl">
              The best site here is one you did not know you were looking for.
            </blockquote>
          </section>

          <section aria-labelledby="how-heading">
            <h2
              id="how-heading"
              className="font-display text-3xl font-semibold leading-[0.98] tracking-[-0.04em] text-foreground sm:text-4xl"
            >
              How it works
            </h2>
            <ol className="mt-6 space-y-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.title}
                    className="flex gap-4 rounded-2xl border border-border bg-card p-5 sm:gap-5 sm:p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/40 text-foreground"
                    >
                      <Icon className="size-5" strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <span className="text-[11px] font-semibold tabular-nums tracking-[0.14em] text-brand">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="text-base font-semibold tracking-[-0.015em] text-foreground sm:text-[17px]">
                          {step.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="look-for-heading">
            <h2
              id="look-for-heading"
              className="font-display text-3xl font-semibold leading-[0.98] tracking-[-0.04em] text-foreground sm:text-4xl"
            >
              What we look for
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.8] text-foreground/85 sm:text-base">
              A site does not need to be big or polished to belong here. It needs to work, have a
              clear purpose and be safe to open.
            </p>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {CHECKS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-2xl border border-border bg-card/70 px-4 py-3.5 text-sm leading-relaxed text-foreground/85"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand"
                  >
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to="/guidelines"
              className="group mt-5 inline-flex items-center gap-1 rounded-md text-sm font-semibold text-brand underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Read the full community guidelines
              <ChevronRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <nav
            aria-labelledby="explore-heading"
            className="rounded-2xl border border-border bg-card p-5"
          >
            <h2 id="explore-heading" className="text-sm font-semibold text-foreground">
              Start exploring
            </h2>
            <ul className="-mx-2.5 mt-2 space-y-0.5">
              <li>
                <Link to="/categories" className={ASIDE_LINK_CLASS}>
                  <span className="inline-flex items-center gap-2">
                    <LayoutGrid
                      className="size-4 text-muted-foreground"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    Browse all categories
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </Link>
              </li>
              <li>
                <Link to="/" search={{ tab: 1 }} className={ASIDE_LINK_CLASS}>
                  <span className="inline-flex items-center gap-2">
                    <Trophy
                      className="size-4 text-muted-foreground"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    See the full ranking
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </Link>
              </li>
              <li>
                <Link to="/blog" className={ASIDE_LINK_CLASS}>
                  <span className="inline-flex items-center gap-2">
                    <BookOpen
                      className="size-4 text-muted-foreground"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    Read the blog
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            </ul>
          </nav>

          <div className="rounded-[24px] border border-brand-border/70 bg-gradient-to-br from-brand-soft via-card to-card p-6">
            <h2 className="font-display text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-foreground">
              Know a site that belongs here?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Vote for three sites you like, then submit your own. It takes a few minutes and costs
              nothing.
            </p>
            <Link
              to="/submit"
              className="group mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-95"
            >
              Submit a site
              <ArrowUpRight
                className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-muted/30 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Mail className="size-4 text-brand" strokeWidth={1.9} aria-hidden="true" />
              Say hello
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Questions, ideas or a listing to fix? We read every note.
            </p>
            <a
              href={`mailto:${LEGAL_CONTACT_EMAIL}`}
              className="mt-2 inline-flex min-h-9 items-center rounded-md text-[13px] font-medium text-brand underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {LEGAL_CONTACT_EMAIL}
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
