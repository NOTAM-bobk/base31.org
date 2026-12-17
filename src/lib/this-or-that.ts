import type { DirectorySite } from "@/data/rank";

export type DuelPair = readonly [DirectorySite, DirectorySite];

export function duelPairKey(
  pair: readonly [Pick<DirectorySite, "url">, Pick<DirectorySite, "url">],
) {
  return [pair[0].url, pair[1].url].sort().join("|");
}

/**
 * Pick two different sites for one This or That round. When at least two fresh
 * sites remain, exclude the sites from the previous round so the next draw
 * always feels new.
 */
export function pickDuelPair(
  sites: readonly DirectorySite[],
  options: { excludeUrls?: readonly string[]; random?: () => number } = {},
): DuelPair | null {
  const valid = sites.filter((site) => Boolean(site.url));
  if (valid.length < 2) return null;

  const excluded = options.excludeUrls ?? [];
  const excludedSet = new Set(excluded);
  const fresh = valid.filter((site) => !excludedSet.has(site.url));
  const pool = fresh.length >= 2 ? fresh : valid;
  const random = options.random ?? Math.random;
  const pickIndex = (size: number) => Math.min(size - 1, Math.max(0, Math.floor(random() * size)));

  const firstIndex = pickIndex(pool.length);
  let secondIndex = pickIndex(pool.length - 1);
  if (secondIndex >= firstIndex) secondIndex += 1;
  const first = pool[firstIndex]!;
  const second = pool[secondIndex]!;

  let pair: DuelPair = random() < 0.5 ? [first, second] : [second, first];

  if (fresh.length < 2 && excluded.length >= 2) {
    const excludedKey = [...excluded].sort().join("|");
    if (duelPairKey(pair) === excludedKey) {
      const alternate = pool.find((site) => site.url !== first.url && site.url !== second.url);
      if (alternate) {
        pair = random() < 0.5 ? [first, alternate] : [alternate, first];
      }
    }
  }

  return pair;
}
