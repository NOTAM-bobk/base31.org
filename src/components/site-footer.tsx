import { RuixenGradientFooter } from "@/components/ui/ruixen-gradient-footer";

const columns = [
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
      { label: "Reference & learning", href: "/categories/reference" },
    ],
  },
];

export function SiteFooter() {
  return (
    <RuixenGradientFooter
      gradientHeight="40vh"
      className="relative isolate border-t border-border/60"
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-12 sm:px-10">
        <div className="grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <a href="/" className="group inline-flex items-center gap-2 text-foreground">
              <img
                src="/icon.svg"
                alt=""
                className="size-5 rounded-[5px] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-6 motion-safe:group-hover:scale-105"
              />
              <span className="font-mono text-sm uppercase tracking-widest">Newbase</span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A living index of the new web. Find fresh sites, or publish your own.
            </p>

            <a
              href="/#all-sites"
              className="mt-6 inline-flex h-9 items-center rounded-md bg-foreground px-4 font-mono text-xs uppercase tracking-wider text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 motion-safe:active:scale-95"
            >
              Browse all sites
            </a>
          </div>

          <nav className="grid grid-cols-2 gap-10 font-mono text-xs uppercase tracking-wider sm:grid-cols-4 lg:col-span-4">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-foreground">{column.title}</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="inline-block text-muted-foreground transition-[color,transform,translate] duration-200 hover:text-foreground motion-safe:hover:translate-x-0.5"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-border/60 pb-2 pt-6 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          <a href="/blog" className="transition-colors hover:text-foreground">Blog</a>
          <a href="/privacy" className="transition-colors hover:text-foreground">Privacy Policy</a>
          <a href="/terms" className="transition-colors hover:text-foreground">Terms</a>
          <a href="/cookies" className="transition-colors hover:text-foreground">Cookies</a>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/60 pb-2 pt-6 font-mono text-xs uppercase tracking-wider text-muted-foreground sm:flex-row">
          <span>© 2026 Newbase</span>
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Updated weekly
          </span>
          <span>The independent web</span>
        </div>
      </div>
    </RuixenGradientFooter>
  );
}
