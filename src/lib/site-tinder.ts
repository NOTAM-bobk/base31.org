import type { DirectorySite } from "@/data/rank";

/** Sites dealt in one Site Tinder round. */
export const SITE_TINDER_DECK_SIZE = 18;

/**
 * Shuffle a copy of the directory into a Site Tinder deck with a Fisher-Yates
 * shuffle. The input array is never changed.
 */
export function buildTinderDeck(
  sites: readonly DirectorySite[],
  options: { random?: () => number; size?: number } = {},
): DirectorySite[] {
  const random = options.random ?? Math.random;
  const pool = sites.filter((site) => Boolean(site.url));
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.min(index, Math.max(0, Math.floor(random() * (index + 1))));
    [pool[index], pool[swapIndex]] = [pool[swapIndex]!, pool[index]!];
  }
  const size = Math.max(0, Math.floor(options.size ?? SITE_TINDER_DECK_SIZE));
  return pool.slice(0, size);
}
