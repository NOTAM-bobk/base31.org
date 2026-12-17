import { describe, expect, it } from "vitest";
import { LAUNCHED_AT_MS } from "@/lib/launch-time";
import {
  formatRankWeekRange,
  RANK_WEEK_MS,
  rankWeekIndexAt,
  rankWeekWindow,
  selectWeekVotes,
} from "@/lib/rank-weeks";

describe("rank week windows", () => {
  it("counts exact seven-day windows from the launch moment", () => {
    expect(RANK_WEEK_MS).toBe(604_800_000);
    expect(rankWeekIndexAt(LAUNCHED_AT_MS - 1)).toBe(0);
    expect(rankWeekIndexAt(LAUNCHED_AT_MS)).toBe(0);
    expect(rankWeekIndexAt(LAUNCHED_AT_MS + RANK_WEEK_MS - 1)).toBe(0);
    expect(rankWeekIndexAt(LAUNCHED_AT_MS + RANK_WEEK_MS)).toBe(1);
    expect(rankWeekIndexAt(Date.parse("2026-12-17T12:00:00.000Z"))).toBe(12);

    const week = rankWeekWindow(12);
    expect(week.index).toBe(12);
    expect(week.start).toBe(LAUNCHED_AT_MS + 12 * RANK_WEEK_MS);
    expect(week.endExclusive - week.start).toBe(RANK_WEEK_MS);
  });

  it("formats each window as a readable date range", () => {
    expect(formatRankWeekRange(0)).toBe("Sep 20 – Sep 27, 2026");
    expect(formatRankWeekRange(12)).toBe("Dec 13 – Dec 20, 2026");
  });

  it("uses weekly totals and only falls back to all-time totals for the current week on older data", () => {
    const weekly = { 0: { a: 2 }, 12: { a: 4, b: 1 } };

    expect(selectWeekVotes(weekly, { a: 9, b: 3 }, 12, 12)).toEqual({ a: 4, b: 1 });
    expect(selectWeekVotes(weekly, { a: 9, b: 3 }, 5, 12)).toEqual({});
    expect(selectWeekVotes({}, { a: 9, b: 3 }, 12, 12)).toEqual({ a: 9, b: 3 });
    expect(selectWeekVotes({}, { a: 9, b: 3 }, 11, 12)).toEqual({});
  });
});
