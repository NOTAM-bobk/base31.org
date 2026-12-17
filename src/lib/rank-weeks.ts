import { useEffect, useState } from "react";
import type { VoteMap, WeeklyVoteMap } from "@/data/rank";
import { LAUNCHED_AT_MS } from "@/lib/launch-time";

/** Every ranking window lasts exactly seven days, counted from the launch moment. */
export const RANK_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export type RankWeekWindow = {
  index: number;
  start: number;
  endExclusive: number;
};

const DAY_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "UTC",
});

/** Zero-based week index for a moment in time. Times before launch belong to week 0. */
export function rankWeekIndexAt(timeMs: number, launchedAtMs: number = LAUNCHED_AT_MS): number {
  if (!Number.isFinite(timeMs) || timeMs <= launchedAtMs) return 0;
  return Math.floor((timeMs - launchedAtMs) / RANK_WEEK_MS);
}

/**
 * Current zero-based week for components. It refreshes at the next week
 * boundary and when the tab becomes visible again, so an open tab does not keep
 * showing yesterday's "this week" after the window closes.
 */
export function useCurrentRankWeek(): number {
  const [week, setWeek] = useState(() => rankWeekIndexAt(Date.now()));

  useEffect(() => {
    let timer: number | undefined;
    const sync = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      const now = Date.now();
      const index = rankWeekIndexAt(now);
      setWeek(index);
      const nextStart = LAUNCHED_AT_MS + (index + 1) * RANK_WEEK_MS;
      timer = window.setTimeout(sync, Math.max(1000, nextStart - now + 250));
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };

    sync();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", sync);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", sync);
    };
  }, []);

  return week;
}

export function rankWeekWindow(
  index: number,
  launchedAtMs: number = LAUNCHED_AT_MS,
): RankWeekWindow {
  const safeIndex = Math.max(0, Math.floor(index));
  const start = launchedAtMs + safeIndex * RANK_WEEK_MS;
  return { index: safeIndex, start, endExclusive: start + RANK_WEEK_MS };
}

/** Readable UTC date range for a 7-day window, for example "Dec 13 – Dec 20, 2026". */
export function formatRankWeekRange(index: number, launchedAtMs: number = LAUNCHED_AT_MS): string {
  const { start, endExclusive } = rankWeekWindow(index, launchedAtMs);
  const startDay = DAY_FORMATTER.format(start);
  const endDay = DAY_FORMATTER.format(endExclusive);
  const startYear = YEAR_FORMATTER.format(start);
  const endYear = YEAR_FORMATTER.format(endExclusive);
  if (startYear === endYear) return `${startDay} – ${endDay}, ${startYear}`;
  return `${startDay}, ${startYear} – ${endDay}, ${endYear}`;
}

/**
 * Votes for one week. When an older backend sends only all-time totals, treat
 * those totals as the current week so the board still works. Closed weeks have
 * no fallback and stay empty.
 */
export function selectWeekVotes(
  weeklyVotes: WeeklyVoteMap,
  allTimeVotes: VoteMap,
  weekIndex: number,
  currentWeekIndex: number,
): VoteMap {
  if (Object.keys(weeklyVotes).length === 0) {
    return weekIndex === currentWeekIndex ? allTimeVotes : {};
  }
  return weeklyVotes[weekIndex] ?? {};
}
