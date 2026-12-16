import { Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import type { ReactNode } from "react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { legalDocs, LEGAL_CONTACT_EMAIL, type LegalDoc, type LegalDocSlug } from "@/data/legal";
import { cn } from "@/lib/utils";

function LegalDocLink({
  slug,
  children,
  className,
}: {
  slug: LegalDocSlug;
  children: ReactNode;
  className?: string;
}) {
  switch (slug) {
    case "privacy":
      return (
        <Link to="/privacy" className={className}>
          {children}
        </Link>
      );
    case "terms":
      return (
        <Link to="/terms" className={className}>
          {children}
        </Link>
      );
    case "cookies":
      return (
        <Link to="/cookies" className={className}>
          {children}
        </Link>
      );
    case "guidelines":
      return (
        <Link to="/guidelines" className={className}>
          {children}
        </Link>
      );
  }
}

function headingId(index: number) {
  return `legal-section-${index}`;
}

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-10 sm:pt-28">
      <PageBreadcrumbs items={[{ label: "Home", to: "/" }, { label: doc.title }]} />

      <header className="rise-in mt-6 border-b border-border pb-8 sm:mt-8">
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          Legal
        </span>
        <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-foreground sm:text-6xl">
          {doc.title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {doc.summary}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated <span className="font-medium text-foreground">{doc.updated}</span>
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
        <article className="max-w-2xl space-y-10">
          {doc.sections.map((section, index) => (
            <section
              key={section.heading}
              aria-labelledby={headingId(index)}
              className="scroll-mt-24"
            >
              <h2
                id={headingId(index)}
                className="font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[1.7rem]"
              >
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 text-[15px] leading-[1.75] text-foreground/85 sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="mt-3 list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-foreground/85 marker:text-brand sm:text-base">
                  {section.bullets.map((item) => (
                    <li key={item} className="pl-1">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.after?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 text-[15px] leading-[1.75] text-foreground/85 sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <nav
            aria-label="Legal documents"
            className="rounded-2xl border border-border bg-card p-5"
          >
            <h2 className="text-sm font-semibold text-foreground">Legal documents</h2>
            <ul className="mt-3 space-y-1">
              {legalDocs.map((entry) => {
                const isCurrent = entry.slug === doc.slug;
                return (
                  <li key={entry.slug}>
                    <LegalDocLink
                      slug={entry.slug}
                      className={cn(
                        "flex min-h-9 items-center rounded-lg px-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                        isCurrent
                          ? "bg-brand-soft font-semibold text-brand"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {entry.navLabel}
                    </LegalDocLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="rounded-2xl border border-border bg-muted/30 p-5">
            <p className="text-sm font-semibold text-foreground">Questions about this page?</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Send a note and we will get back to you.
            </p>
            <a
              href={`mailto:${LEGAL_CONTACT_EMAIL}`}
              className="mt-3 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-brand transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Mail className="size-4" strokeWidth={1.9} aria-hidden="true" />
              {LEGAL_CONTACT_EMAIL}
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default LegalPage;
