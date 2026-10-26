import { motion, useReducedMotion } from "framer-motion";
import { Globe2, LayoutGrid } from "lucide-react";

function SitePlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-lg border border-border bg-card">
      <div className={`${compact ? "aspect-[2.4/1]" : "aspect-[1.8/1]"} flex items-center justify-center border-b border-border bg-muted/50`}>
        <Globe2 className="size-7 text-muted-foreground/25" strokeWidth={1} />
      </div>
      <div className="flex items-start gap-3 p-4">
        <div className="size-9 shrink-0 rounded-md bg-muted" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="h-2.5 w-2/3 rounded-sm bg-muted" />
          <div className="h-2 w-full rounded-sm bg-muted/70" />
          <div className="h-2 w-4/5 rounded-sm bg-muted/70" />
        </div>
      </div>
    </div>
  );
}

function SiteSection({ title, count, compact = false }: { title: string; count: number; compact?: boolean }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label={title} className="border-t border-border py-8 sm:py-10">
      <h2 className="mb-6 font-display text-3xl text-foreground sm:text-4xl">{title}</h2>
      <div role="img" aria-label={`${title}: site placeholders`} className="-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-3 sm:-mx-10 sm:px-10">
        {Array.from({ length: count }, (_, index) => <div key={index} className="w-72 shrink-0 snap-start sm:w-80"><SitePlaceholder compact={compact} /></div>)}
      </div>
    </motion.section>
  );
}

export function DiscoverContent() {
  const reducedMotion = useReducedMotion();
  return (
    <main className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
      <motion.header
        initial={reducedMotion ? false : { opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
        className="flex min-h-[420px] flex-col items-center justify-center gap-6 pb-12 pt-24 text-center sm:min-h-[480px]"
      >
        <h1 className="font-display text-5xl leading-[1.05] text-foreground sm:text-7xl lg:text-8xl">Find the Undicoverd</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">Find new sites, publish cool sites- In milliseconds</p>
      </motion.header>
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35 }}
      >
        <SiteSection title="Top today" count={3} />
        <SiteSection title="Recently released" count={3} compact />
        <motion.section initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6 }} aria-label="Browse by categories" className="border-t border-border py-8 sm:py-10">
          <h2 className="mb-6 font-display text-3xl text-foreground sm:text-4xl">Browse by categories</h2>
          <div role="img" aria-label="Category placeholders" className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 sm:-mx-10 sm:px-10">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} aria-hidden="true" className="flex min-h-36 w-48 shrink-0 snap-start flex-col justify-between rounded-lg border border-border bg-muted/30 p-5">
                <LayoutGrid className="size-6 text-muted-foreground/35" strokeWidth={1.5} />
                <div className="h-2.5 w-2/3 rounded-sm bg-muted" />
              </div>
            ))}
          </div>
        </motion.section>
        <SiteSection title="All sites" count={6} compact />
      </motion.div>
    </main>
  );
}