import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import Aurora from "@/components/aurora";
import { categoryVisuals } from "@/components/category-visuals";
import { SiteCard } from "@/components/site-card";
import { categories, categoryGroups, getCategoryCount } from "@/data/categories";
import { sites, type Site } from "@/data/sites";
import { cn } from "@/lib/utils";

const trustedAvatars = ["Kai", "Nora", "Sana"];

function diceBearAvatar(seed: string) {
  return `https://api.dicebear.com/10.x/lorelei/svg?seed=${encodeURIComponent(seed)}&backgroundColor=d1d4f9,b6e3f4,c0aede&radius=50`;
}

const newestSites = sites.slice(0, 6);
const recentlyReleasedSites = sites.slice(6, 12);
const sitesByUrl = new Map(sites.map((site) => [site.url, site]));

function pickSites(urls: string[]) {
  return urls.flatMap((url) => {
    const site = sitesByUrl.get(url);
    return site ? [site] : [];
  });
}

const topPickSites = pickSites([
  "https://milly.one/the-coat-check",
  "https://prismtect.com/?r=base31",
  "https://synfield.space/explore/",
]);

const promisingDirectorySites = pickSites([
  "https://cargames.si/",
  "https://freeonlinegames.si/",
  "https://brainrotgaming.com/",
  "https://solanabulls.com/",
  "https://codemodshub.com/",
  "https://minigolfspots.com/",
]);

function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="font-display text-3xl leading-none text-foreground sm:text-4xl">{title}</h2>
      {children}
    </div>
  );
}

function SiteCarousel({ sites }: { sites: Site[] }) {
  return (
    <ul className="-mx-6 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto px-6 pb-3 sm:-mx-10 sm:px-10">
      {sites.map((site) => (
        <li key={site.url} className="w-72 shrink-0 snap-start sm:w-80">
          <SiteCard site={site} />
        </li>
      ))}
    </ul>
  );
}

function SiteRow({ title, sites }: { title: string; sites: Site[] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label={title}
      className="border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title={title} />
      <SiteCarousel sites={sites} />
    </motion.section>
  );
}

function NewAndNoteworthy({ sites }: { sites: Site[] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label="New, and noteworthy"
      className="border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="New, and noteworthy">
        <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
          Just landed
        </span>
      </SectionHeading>
      <SiteCarousel sites={sites} />
    </motion.section>
  );
}

function Categories() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-labelledby="categories-heading"
      className="border-t border-border py-10 sm:py-14"
    >
      <div className="mb-7 flex items-center justify-between gap-3 sm:mb-8 sm:gap-4">
        <h2
          id="categories-heading"
          className="font-display text-3xl leading-none text-foreground sm:text-4xl"
        >
          Categories
        </h2>
        <Link
          to="/categories"
          className="group inline-flex shrink-0 items-center gap-0.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
        >
          All categories
          <ChevronRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden
          />
        </Link>
      </div>
      <div className="grid gap-x-8 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
        {categoryGroups.map((group) => (
          <div key={group}>
            <h3 className="mb-3 text-[13px] font-normal text-muted-foreground">{group}</h3>
            <ul className="space-y-0.5">
              {categories
                .filter((category) => category.group === group)
                .map((category) => {
                  const visual = categoryVisuals[category.slug];
                  const Icon = visual.icon;
                  return (
                    <li key={category.slug}>
                      <Link
                        to="/categories/$slug"
                        params={{ slug: category.slug }}
                        className="group -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-md border",
                            visual.tileClass,
                          )}
                        >
                          <Icon
                            className={cn("size-4", visual.iconClass)}
                            strokeWidth={1.7}
                            aria-hidden
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground/90">
                          {category.name}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {getCategoryCount(category.slug)}
                        </span>
                        <ChevronRight
                          className="size-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

function PromisingDirectories({ sites }: { sites: Site[] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Promising directories"
      className="border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="Promising directories" />
      <div className="grid gap-4 sm:grid-cols-2">
        {sites.map((site) => (
          <SiteCard key={site.url} site={site} />
        ))}
      </div>
    </motion.section>
  );
}

function AllSites({ sites }: { sites: Site[] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label="All sites"
      className="border-t border-border py-8 sm:py-10"
    >
      <SectionHeading title="All sites">
        <span className="text-xs text-muted-foreground">{sites.length} sites</span>
      </SectionHeading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sites.map((site) => (
          <SiteCard key={site.url} site={site} />
        ))}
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
        className="relative isolate flex min-h-[460px] flex-col items-center justify-center gap-6 overflow-hidden pb-14 pt-28 text-center sm:min-h-[540px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] overflow-hidden"
        >
          <div className="absolute inset-0 opacity-55 dark:opacity-75">
            <Aurora
              colorStops={["#5227FF", "#7cff67", "#5227FF"]}
              amplitude={1}
              blend={0.5}
              height={0.45}
              speed={1}
              glow={0.6}
            />
          </div>
          <div className="absolute inset-0 [background-image:radial-gradient(circle,var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_45%,#000_10%,transparent_78%)] opacity-70" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
        </div>
        <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card/80 py-1 pl-1.5 pr-4 shadow-sm backdrop-blur-sm">
          <div className="flex -space-x-2">
            {trustedAvatars.map((seed) => (
              <img
                key={seed}
                src={diceBearAvatar(seed)}
                alt=""
                width={32}
                height={32}
                loading="eager"
                decoding="async"
                className="size-8 rounded-full border-2 border-card bg-muted object-cover"
              />
            ))}
          </div>
          <span className="text-xs font-medium text-foreground/80 sm:text-sm">
            Published by 500+ developers
          </span>
        </div>
        <h1 className="font-display text-5xl leading-[1.05] text-foreground sm:text-7xl lg:text-8xl">
          Find the Undicoverd
        </h1>
        <div className="flex flex-col items-center gap-4">
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:max-w-xl sm:text-base">
            Find new sites, publish cool sites- In milliseconds
          </p>
          <a
            href="#"
            className="group inline-flex items-center gap-1 text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
          >
            Submit your site
            <ArrowUpRight
              className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.8}
              aria-hidden
            />
          </a>
        </div>
      </motion.header>
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35 }}
      >
        <NewAndNoteworthy sites={newestSites} />
        <SiteRow title="Top today" sites={topPickSites} />
        <SiteRow title="Recently released" sites={recentlyReleasedSites} />
        <Categories />
        <PromisingDirectories sites={promisingDirectorySites} />
        <AllSites sites={sites} />
      </motion.div>
    </main>
  );
}
