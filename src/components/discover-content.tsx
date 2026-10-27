import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Blocks,
  Box,
  Briefcase,
  Brush,
  Building2,
  Camera,
  ChevronRight,
  Clapperboard,
  Cloud,
  Code2,
  Database,
  Gamepad2,
  GitBranch,
  HeartPulse,
  Newspaper,
  Palette,
  PenTool,
  Plane,
  Rocket,
  ShieldCheck,
  Shirt,
  Sparkles,
  Tag,
  Type,
  UtensilsCrossed,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { sites, type Site } from "@/data/sites";
import { cn } from "@/lib/utils";

type Category = { label: string; count: string; icon: LucideIcon };
type CategoryGroup = { title: string; columns: 1 | 2; items: Category[] };

const categoryGroups: CategoryGroup[] = [
  {
    title: "Creative & design",
    columns: 2,
    items: [
      { label: "Portfolios", count: "1.2K", icon: Briefcase },
      { label: "Design studios", count: "640", icon: Palette },
      { label: "Photography", count: "512", icon: Camera },
      { label: "Illustration", count: "318", icon: PenTool },
      { label: "Typography", count: "204", icon: Type },
      { label: "Motion", count: "187", icon: Clapperboard },
      { label: "3D & WebGL", count: "291", icon: Box },
      { label: "Branding", count: "356", icon: Tag },
      { label: "Architecture", count: "128", icon: Building2 },
      { label: "Art", count: "470", icon: Brush },
    ],
  },
  {
    title: "Tech & product",
    columns: 2,
    items: [
      { label: "AI tools", count: "2.4K", icon: Sparkles },
      { label: "Developer tools", count: "1.8K", icon: Code2 },
      { label: "Open source", count: "970", icon: GitBranch },
      { label: "Startups", count: "812", icon: Rocket },
      { label: "SaaS", count: "1.1K", icon: Cloud },
      { label: "Productivity", count: "906", icon: Zap },
      { label: "No-code", count: "428", icon: Blocks },
      { label: "Security", count: "267", icon: ShieldCheck },
      { label: "Data", count: "341", icon: Database },
      { label: "Dev blogs", count: "634", icon: Newspaper },
    ],
  },
  {
    title: "Life & play",
    columns: 1,
    items: [
      { label: "Travel", count: "385", icon: Plane },
      { label: "Food", count: "296", icon: UtensilsCrossed },
      { label: "Fashion", count: "214", icon: Shirt },
      { label: "Health", count: "178", icon: HeartPulse },
      { label: "Games", count: "964", icon: Gamepad2 },
    ],
  },
];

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

function siteHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function SiteCard({ site }: { site: Site }) {
  const initial = site.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 font-display text-lg leading-none text-foreground/70">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground">
            {site.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{siteHost(site.url)}</p>
        </div>
        <ArrowUpRight
          className="mt-0.5 size-4 shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.6}
          aria-hidden
        />
      </div>
      {site.description ? (
        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
          {site.description}
        </p>
      ) : null}
    </a>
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

function CategoryGroupBlock({ group }: { group: CategoryGroup }) {
  return (
    <div className={cn(group.columns === 1 && "md:col-span-2 xl:col-span-1")}>
      <h3 className="mb-2.5 text-[13px] font-normal text-muted-foreground sm:mb-3">
        {group.title}
      </h3>
      <ul
        className={cn(
          "grid grid-cols-1 gap-x-5 min-[360px]:grid-cols-2",
          group.columns === 2
            ? "xl:grid-flow-col xl:grid-cols-2 xl:grid-rows-5 xl:gap-x-6"
            : "xl:grid-flow-row xl:grid-cols-1",
        )}
      >
        {group.items.map(({ label, count, icon: Icon }) => (
          <li key={label} className="flex min-w-0 items-center gap-1 py-2 sm:gap-2.5">
            <Icon
              className="size-4 shrink-0 text-foreground/70 lg:size-[17px]"
              strokeWidth={1.6}
              aria-hidden
            />
            <span className="truncate text-[13px] font-medium text-foreground/90 lg:text-sm">
              {label}
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground lg:text-xs">
              {count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Categories({ onBrowseCategories }: { onBrowseCategories?: (() => void) | undefined }) {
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
        <button
          type="button"
          onClick={onBrowseCategories}
          className="group inline-flex shrink-0 items-center gap-0.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
        >
          All categories
          <ChevronRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden
          />
        </button>
      </div>
      <div className="grid gap-x-8 gap-y-7 md:grid-cols-2 md:gap-y-9 xl:grid-cols-[1fr_1fr_0.82fr] xl:gap-x-8">
        {categoryGroups.map((group) => (
          <CategoryGroupBlock key={group.title} group={group} />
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

export function DiscoverContent({ onBrowseCategories }: { onBrowseCategories?: () => void }) {
  const reducedMotion = useReducedMotion();
  return (
    <main className="mx-auto max-w-6xl px-6 pb-16 sm:px-10">
      <motion.header
        initial={reducedMotion ? false : { opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
        className="relative isolate flex min-h-[460px] flex-col items-center justify-center gap-6 overflow-hidden pb-14 pt-28 text-center sm:min-h-[540px]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 [background-image:radial-gradient(circle,var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_45%,#000_10%,transparent_78%)]" />
          <div className="absolute left-1/2 top-1/2 size-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/[0.04] blur-3xl" />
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
            Trusted by 10,000+ people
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
        <Categories onBrowseCategories={onBrowseCategories} />
        <PromisingDirectories sites={promisingDirectorySites} />
        <AllSites sites={sites} />
      </motion.div>
    </main>
  );
}
