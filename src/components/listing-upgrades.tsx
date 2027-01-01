import { BadgeCheck, CalendarClock, Crown, type LucideIcon } from "lucide-react";

type ListingUpgrade = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

/**
 * Paid listing upgrades shown at the end of the submit flow. None of them can be
 * bought yet: each card is labeled "Coming soon" and its button stays disabled.
 * Publishing a site stays free either way.
 */
export const LISTING_UPGRADES: readonly ListingUpgrade[] = [
  {
    id: "premium-spot",
    title: "Premium spot",
    description: "Pin your card to a highlighted spot near the top of Discover.",
    icon: Crown,
  },
  {
    id: "featured-month",
    title: "Featured for a month",
    description: "Keep your site in the featured rows for 30 days.",
    icon: CalendarClock,
  },
  {
    id: "verified-listing",
    title: "Verified listing",
    description: "Get a verified check on your card once we confirm you own the site.",
    icon: BadgeCheck,
  },
];

export function ListingUpgrades() {
  return (
    <section aria-labelledby="listing-upgrades-title" className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="listing-upgrades-title" className="text-sm font-semibold text-foreground">
          Boost your listing
        </h3>
        <p className="text-xs text-muted-foreground">Optional. Publishing stays free.</p>
      </div>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {LISTING_UPGRADES.map(({ id, title, description, icon: Icon }) => (
          <li
            key={id}
            className="sketch-panel flex min-w-0 flex-col rounded-2xl bg-card p-4"
            aria-label={`${title}, coming soon`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Icon className="size-[18px]" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="rounded-full border-[1.5px] border-dashed border-foreground/30 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                Coming soon
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="sketch-btn sketch-btn-paper mt-4 inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-full px-4 text-xs font-semibold text-muted-foreground opacity-60"
            >
              Not available yet
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ListingUpgrades;
