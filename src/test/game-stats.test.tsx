import { cleanup, render, screen, within } from "@testing-library/react";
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
  totalRoundsPlayed,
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
    expect(stats.siteTinderDecks).toBe(0);
    expect(stats.keptSites).toEqual([DUST_URL]);
    expect(stats.lastPlayedAt).toEqual(expect.any(Number));
    // Card swipes alone are not rounds. Only matches and finished decks are.
    expect(totalRoundsPlayed(stats)).toBe(2);

    const saved = JSON.parse(window.localStorage.getItem(GAME_STATS_STORAGE_KEY) ?? "{}");
    expect(saved.siteTinderKept).toBe(1);
  });

  it("counts one finished Site Tinder deck as one round", () => {
    for (let card = 0; card < 18; card += 1) {
      recordGameStat({ game: "site-tinder", decision: "skip" });
    }
    recordGameStat({ game: "site-tinder-deck" });

    const stats = getGameStats();
    expect(stats.siteTinderSkipped).toBe(18);
    expect(stats.siteTinderDecks).toBe(1);
    expect(totalRoundsPlayed(stats)).toBe(1);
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
      siteTinderDecks: 0,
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
    recordGameStat({ game: "site-tinder-deck" });

    render(<ProfileContent />);

    expect(screen.getByRole("heading", { name: "Game stats" })).toBeInTheDocument();
    expect(screen.getByText("Site Tinder decks + This or That matches")).toBeInTheDocument();
    expect(screen.getByText("1 vote cast")).toBeInTheDocument();
    expect(screen.getByText("1 deck · 1 kept, 1 skipped")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kept from Site Tinder" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: sites[0]!.name })).toHaveAttribute("href", DUST_URL);

    // Rounds played counts the deck and the match, not the two card swipes.
    const roundsCard = screen.getByText("Rounds played").closest(".sketch-panel");
    expect(roundsCard).not.toBeNull();
    expect(within(roundsCard as HTMLElement).getByText("2")).toBeInTheDocument();
    const tinderCard = screen.getByText("Site Tinder cards seen").closest(".sketch-panel");
    expect(tinderCard).not.toBeNull();
    expect(within(tinderCard as HTMLElement).getByText("2")).toBeInTheDocument();
  });
});
