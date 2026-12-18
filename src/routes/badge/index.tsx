import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, ShieldCheck } from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SketchSquiggle } from "@/components/sketch-marks";
import { SiteBadgeEmbedCard } from "@/components/site-badge";
import { SITE_NAME, breadcrumbJsonLd, buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/badge/")({
  head: () => {
    const path = "/badge";
    const title = `Badge — Show your site is listed on ${SITE_NAME}`;
    const description =
      "Add a small Listed on base31.org badge to your website with a copyable iframe embed. Optional, lightweight and links back to base31.org.";
    return buildSeo({
      title,
      description,
      path,
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Badge", path },
        ]),
      ],
    });
  },
  component: BadgePage,
});

function BadgePage() {
  return (
    <main className="mx-auto max-w-4xl px-5 pb-20 pt-24 sm:px-10 sm:pt-28">
      <PageBreadcrumbs items={[{ label: "Home", to: "/" }, { label: "Badge" }]} />

      <header className="sketch-rule-b mt-6 pb-8 sm:mt-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border/70 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
          <BadgeCheck className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          Optional
        </span>
        <h1 className="mt-4 text-balance font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          Share the badge.
        </h1>
        <SketchSquiggle className="mt-4 h-3 w-32 text-brand" />
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Listed on {SITE_NAME}? You can show it on your own site with a small iframe badge. It
          links back to {SITE_NAME} so visitors can discover more fresh corners of the web.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] lg:items-start">
        <SiteBadgeEmbedCard />

        <aside className="sketch-panel rounded-[24px] bg-card p-5 text-sm">
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldCheck className="size-4 text-brand" strokeWidth={2} aria-hidden="true" />
            How it works
          </h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted-foreground">
            <li>Copy the iframe code above.</li>
            <li>Paste it into your site&apos;s footer, about page or sidebar.</li>
            <li>Clicking the badge opens {SITE_NAME} in the top window.</li>
            <li>No scripts and no tracking are added to your page.</li>
          </ul>
          <Link
            to="/submit"
            className="sketch-link mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
            Submit or update a site
          </Link>
        </aside>
      </div>
    </main>
  );
}
