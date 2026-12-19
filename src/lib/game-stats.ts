import { useSyncExternalStore } from "react";

/** Per-browser game progress shown in Profile. */
export type GameStats = {
  boredPicks: number;
  thisOrThatMatches: number;
  thisOrThatVotes: number;
  siteTinderKept: number;
  siteTinderSkipped: number;
  /** Finished Site Tinder decks. The game calls the whole deck a round. */
  siteTinderDecks: number;
  /** Site URLs kept in Site Tinder, newest first. */
  keptSites: string[];
  lastPlayedAt: number | null;
};

export type GameStatEvent =
  | { game: "bored-button" }
  | { game: "this-or-that"; voted: boolean }
  | { game: "site-tinder"; decision: "keep" | "skip"; siteUrl?: string }
  | { game: "site-tinder-deck" };

export const GAME_STATS_STORAGE_KEY = "base31-game-stats";
export const GAME_STATS_EVENT = "base31:gamestats";

const MAX_KEPT_SITES = 100;

const EMPTY_STATS: GameStats = {
  boredPicks: 0,
  thisOrThatMatches: 0,
  thisOrThatVotes: 0,
  siteTinderKept: 0,
  siteTinderSkipped: 0,
  siteTinderDecks: 0,
  keptSites: [],
  lastPlayedAt: null,
};

let cachedRaw: string | null = null;
let cachedStats: GameStats = EMPTY_STATS;
let hasSnapshot = false;
let storageBlocked = false;

function count(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function parseStats(raw: string | null): GameStats {
  if (!raw) return EMPTY_STATS;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_STATS;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return EMPTY_STATS;
  const record = data as Record<string, unknown>;

  const rawKept = Array.isArray(record["keptSites"]) ? record["keptSites"] : [];
  const keptSites: string[] = [];
  for (const value of rawKept) {
    if (typeof value === "string" && value && !keptSites.includes(value)) {
      keptSites.push(value);
      if (keptSites.length >= MAX_KEPT_SITES) break;
    }
  }

  const rawLastPlayed = record["lastPlayedAt"];
  return {
    boredPicks: count(record["boredPicks"]),
    thisOrThatMatches: count(record["thisOrThatMatches"]),
    thisOrThatVotes: count(record["thisOrThatVotes"]),
    siteTinderKept: count(record["siteTinderKept"]),
    siteTinderSkipped: count(record["siteTinderSkipped"]),
    siteTinderDecks: count(record["siteTinderDecks"]),
    keptSites,
    lastPlayedAt:
      typeof rawLastPlayed === "number" && Number.isFinite(rawLastPlayed) ? rawLastPlayed : null,
  };
}

export function getGameStats(): GameStats {
  if (typeof window === "undefined") return EMPTY_STATS;
  if (storageBlocked) return cachedStats;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(GAME_STATS_STORAGE_KEY);
  } catch {
    storageBlocked = true;
    return cachedStats;
  }
  if (hasSnapshot && raw === cachedRaw) return cachedStats;
  cachedRaw = raw;
  cachedStats = parseStats(raw);
  hasSnapshot = true;
  return cachedStats;
}

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === GAME_STATS_STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener(GAME_STATS_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(GAME_STATS_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerSnapshot(): GameStats {
  return EMPTY_STATS;
}

export function useGameStats(): GameStats {
  return useSyncExternalStore(subscribe, getGameStats, getServerSnapshot);
}

function writeStats(next: GameStats) {
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedStats = next;
  hasSnapshot = true;
  try {
    window.localStorage.setItem(GAME_STATS_STORAGE_KEY, raw);
  } catch {
    // Storage can be blocked (private mode); stats still last for this visit.
    storageBlocked = true;
  }
  window.dispatchEvent(new Event(GAME_STATS_EVENT));
}

/** Save one game action so Profile can show the visitor's progress. */
export function recordGameStat(event: GameStatEvent): void {
  if (typeof window === "undefined") return;
  const current = getGameStats();
  const next: GameStats = { ...current, lastPlayedAt: Date.now() };

  switch (event.game) {
    case "bored-button":
      next.boredPicks = current.boredPicks + 1;
      break;
    case "this-or-that":
      next.thisOrThatMatches = current.thisOrThatMatches + 1;
      if (event.voted) next.thisOrThatVotes = current.thisOrThatVotes + 1;
      break;
    case "site-tinder":
      if (event.decision === "keep") {
        next.siteTinderKept = current.siteTinderKept + 1;
        if (event.siteUrl && !current.keptSites.includes(event.siteUrl)) {
          next.keptSites = [event.siteUrl, ...current.keptSites].slice(0, MAX_KEPT_SITES);
        }
      } else {
        next.siteTinderSkipped = current.siteTinderSkipped + 1;
      }
      break;
    case "site-tinder-deck":
      next.siteTinderDecks = current.siteTinderDecks + 1;
      break;
  }

  writeStats(next);
}

/** One round is one finished Site Tinder deck or one This or That match. */
export function totalRoundsPlayed(stats: GameStats): number {
  return stats.siteTinderDecks + stats.thisOrThatMatches;
}

/** Test-only helper: clear saved game stats and the in-memory snapshot. */
export function resetGameStatsForTests() {
  cachedRaw = null;
  cachedStats = EMPTY_STATS;
  hasSnapshot = false;
  storageBlocked = false;
  try {
    window.localStorage.removeItem(GAME_STATS_STORAGE_KEY);
  } catch {
    // Ignore blocked storage in tests.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(GAME_STATS_EVENT));
}
