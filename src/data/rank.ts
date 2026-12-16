import type { CategorySlug } from "@/data/categories";
import { sites, type Site } from "@/data/sites";

/** A built-in site, or a site someone added from the submit flow. */
export type DirectorySite = Site & {
  category?: CategorySlug;
  submittedAt?: number;
  isUserSubmitted?: boolean;
};

/**
 * Hand-picked starter leaderboard. Scores come in groups of three so a single
 * vote can visibly move a site up the board, even near the top.
 */
export const RANK_SEED_URLS = [
  "https://crokocat.com/game/dustbot/",
  "https://milly.one/the-coat-check",
  "https://shitle.com/",
  "https://lokisvideo.com/",
  "https://jigsaway.com/",
  "https://randomsonggenerator.app/",
  "https://synfield.space/explore/",
  "https://www.irorecipe.com/",
  "https://codemodshub.com/",
  "https://cargames.si/",
  "https://fish-sort-puzzle.com/",
  "https://typingtest.si/",
  "https://onlinesudoku.io/",
  "https://freeonlinegames.si/",
  "https://dailyredgame.com/",
  "https://www.muscans.org/",
  "https://playpeele.com/",
  "https://pdrive.fun/",
  "https://quxnet.net/about",
  "https://prismtect.com/?r=base31",
  "https://www.virtualbouquetmaker.com/",
  "https://easymorsecode.com/",
  "https://gesturesynthlab.com/",
  "https://www.whocriedagi.com/",
] as const;

const TOP_SCORE = 286;
const GROUP_GAP = 14;

const SEED_SCORES = new Map<string, number>(
  RANK_SEED_URLS.map((url, index) => [url, TOP_SCORE - Math.floor(index / 3) * GROUP_GAP]),
);

const SEED_ORDER = new Map<string, number>(RANK_SEED_URLS.map((url, index) => [url, index]));
const BUILT_IN_ORDER = new Map<string, number>(sites.map((site, index) => [site.url, index]));

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Starting score for a site, before any vote saved on this device. */
export function getBaseVotes(site: Pick<DirectorySite, "url" | "isUserSubmitted">): number {
  if (site.isUserSubmitted) return 0;
  const seeded = SEED_SCORES.get(site.url);
  if (seeded !== undefined) return seeded;
  return 8 + (hashString(site.url) % 84);
}

function compareBaseOrder(a: DirectorySite, b: DirectorySite): number {
  const aSeed = SEED_ORDER.get(a.url);
  const bSeed = SEED_ORDER.get(b.url);
  if (aSeed !== undefined && bSeed !== undefined) return aSeed - bSeed;
  if (aSeed !== undefined) return -1;
  if (bSeed !== undefined) return 1;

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
  baseRank: number;
  votes: number;
  baseVotes: number;
  voted: boolean;
  /** Positive means the site moved up compared with its starting position. */
  movement: number;
};

/**
 * Rank real sites by starting score plus the vote saved on this device.
 * Ties keep their starting order, so a single vote is enough to pass a tied site.
 */
export function rankSites(
  allSites: readonly DirectorySite[],
  votedUrls: readonly string[],
): RankedSite[] {
  const baseOrder = [...allSites].sort((a, b) => {
    return getBaseVotes(b) - getBaseVotes(a) || compareBaseOrder(a, b);
  });
  const basePositions = new Map(baseOrder.map((site, index) => [site.url, index + 1]));
  const votedSet = new Set(votedUrls);

  const scored = allSites.map((site) => {
    const baseVotes = getBaseVotes(site);
    const voted = votedSet.has(site.url);
    return { site, baseVotes, voted, votes: baseVotes + (voted ? 1 : 0) };
  });

  scored.sort((a, b) => b.votes - a.votes || compareBaseOrder(a.site, b.site));

  return scored.map((entry, index) => {
    const rank = index + 1;
    const baseRank = basePositions.get(entry.site.url) ?? rank;
    return {
      ...entry,
      rank,
      baseRank,
      movement: baseRank - rank,
    };
  });
}
