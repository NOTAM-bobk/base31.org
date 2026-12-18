import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileContent } from "@/components/profile-content";
import { sites } from "@/data/sites";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";
import {
  GAME_STATS_STORAGE_KEY,
  getGameStats,
  recordGameStat,
  resetGameStatsForTests,
  totalGamesPlayed,
} from "@/lib/game-stats";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({
      children,
      to,
      search,
    }: {
      children?: ReactNode;
      to?: string;
      search?: { tab?: number };
    }) => <a href={`${to ?? "/"}${search?.tab ? `?tab=${search.tab}` : ""}`}>{children}</a>,
  };
});

const DUST_URL = sites[0]!.url;
const FROG_URL = sites[1]!.url;

beforeEach(() => {
  resetDirectoryStoreForTests();
  resetGameStatsForTests();
});

afterEach(() => {
  cleanup();
  resetGameStatsForTests();
});

describe("game stats store", () => {
  it("records bored clicks, matchups and Site Tinder decisions in localStorage", () => {
    recordGameStat({ game: "bored-button" });
    recordGameStat({ game: "this-or-that", voted: true });
    recordGameStat({ game: "this-or-that", voted: false });
    recordGameStat({ game: "site-tinder", decision: "keep", siteUrl: DUST_URL });
    recordGameStat({ game: "site-tinder", decision: "skip", siteUrl: FROG_URL });

    const stats = getGameStats();
    expect(stats.boredPicks).toBe(1);
    expect(stats.thisOrThatMatches).toBe(2);
    expect(stats.thisOrThatVotes).toBe(1);
    expect(stats.siteTinderKept).toBe(1);
    expect(stats.siteTinderSkipped).toBe(1);
    expect(stats.keptSites).toEqual([DUST_URL]);
    expect(stats.lastPlayedAt).toEqual(expect.any(Number));
    expect(totalGamesPlayed(stats)).toBe(5);

    const saved = JSON.parse(window.localStorage.getItem(GAME_STATS_STORAGE_KEY) ?? "{}");
    expect(saved.siteTinderKept).toBe(1);
  });

  it("falls back to empty stats for corrupt saved data", () => {
    window.localStorage.setItem(GAME_STATS_STORAGE_KEY, "{not json");
    resetGameStatsForTests();
    window.localStorage.setItem(GAME_STATS_STORAGE_KEY, "{not json");

    expect(getGameStats()).toMatchObject({
      boredPicks: 0,
      thisOrThatMatches: 0,
      siteTinderKept: 0,
      siteTinderSkipped: 0,
      keptSites: [],
      lastPlayedAt: null,
    });
  });
});

describe("Profile game stats", () => {
  it("shows game totals and sites kept from Site Tinder", () => {
    recordGameStat({ game: "bored-button" });
    recordGameStat({ game: "this-or-that", voted: true });
    recordGameStat({ game: "site-tinder", decision: "keep", siteUrl: DUST_URL });
    recordGameStat({ game: "site-tinder", decision: "skip", siteUrl: FROG_URL });

    render(<ProfileContent />);

    expect(screen.getByRole("heading", { name: "Game stats" })).toBeInTheDocument();
    expect(screen.getByText("Across all three games")).toBeInTheDocument();
    expect(screen.getByText("1 vote cast")).toBeInTheDocument();
    expect(screen.getByText("1 kept, 1 skipped")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kept from Site Tinder" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: sites[0]!.name })).toHaveAttribute("href", DUST_URL);
  });
});
