import type { CategorySlug } from "@/data/categories";
import { sites, type Site } from "@/data/sites";
import type { SitePricing } from "@/lib/submission-fields";

/** A built-in site, or a site someone added from the submit flow. */
export type DirectorySite = Site & {
  /** Primary category, shown on the card and used for ties. */
  category?: CategorySlug;
  /** Every category the site belongs to, primary first. */
  categories?: CategorySlug[];
  submittedAt?: number;
  isUserSubmitted?: boolean;
  /** Shared backend id for submitted sites. */
  submissionId?: string;
  /** True when this browser's visitor added the site. */
  isMine?: boolean;
  /** Public maker or team name for submitted sites. */
  maker?: string;
  makerUrl?: string;
  language?: string;
  launchYear?: number;
  pricing?: SitePricing;
  tags?: string[];
};

export type VoteMap = Record<string, number>;

/** Weekly vote totals keyed by the zero-based 7-day window from launch. */
export type WeeklyVoteMap = Record<number, VoteMap>;

const BUILT_IN_ORDER = new Map(sites.map((site, index) => [site.url, index]));

/** Tie order when sites have the same vote count: curated sites first, then newest submissions. */
export function compareSites(a: DirectorySite, b: DirectorySite): number {
  if (a.isUserSubmitted && b.isUserSubmitted) {
    return (b.submittedAt ?? 0) - (a.submittedAt ?? 0);
  }
  if (a.isUserSubmitted) return 1;
  if (b.isUserSubmitted) return -1;
  return (
    (BUILT_IN_ORDER.get(a.url) ?? Number.MAX_SAFE_INTEGER) -
    (BUILT_IN_ORDER.get(b.url) ?? Number.MAX_SAFE_INTEGER)
  );
}

export type RankedSite = {
  site: DirectorySite;
  rank: number;
  /** Position if every site had zero votes. Used for movement badges. */
  baseRank: number;
  votes: number;
  voted: boolean;
  /** Positive means the site moved up compared with its zero-vote position. */
  movement: number;
};

/**
 * Rank sites by real vote totals from the shared backend. Ties keep a stable
 * curated order, so there are no made-up starting scores.
 */
export function rankSites(
  allSites: readonly DirectorySite[],
  votes: VoteMap = {},
  votedUrls: readonly string[] = [],
): RankedSite[] {
  const baseOrder = [...allSites].sort(compareSites);
  const basePositions = new Map(baseOrder.map((site, index) => [site.url, index + 1]));
  const votedSet = new Set(votedUrls);

  const scored = allSites.map((site) => {
    const rawVotes = votes[site.url] ?? 0;
    return {
      site,
      votes: Number.isFinite(rawVotes) ? Math.max(0, Math.floor(rawVotes)) : 0,
      voted: votedSet.has(site.url),
    };
  });

  scored.sort((a, b) => b.votes - a.votes || compareSites(a.site, b.site));

  return scored.map((entry, index) => {
    const rank = index + 1;
    const baseRank = basePositions.get(entry.site.url) ?? rank;
    return { ...entry, rank, baseRank, movement: baseRank - rank };
  });
}
