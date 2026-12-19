import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GamesContent } from "@/components/games-content";
import { sites } from "@/data/sites";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";
import { getGameStats, resetGameStatsForTests } from "@/lib/game-stats";
import { buildTinderDeck } from "@/lib/site-tinder";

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

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  resetDirectoryStoreForTests();
  resetGameStatsForTests();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GamesContent", () => {
  it("opens a random directory site in a new tab from the Bored button", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ messages: [] })));
    const openMock = vi.spyOn(window, "open").mockImplementation(() => null);
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Open a random site" }));

    expect(openMock).toHaveBeenCalledTimes(1);
    const [url, target, features] = openMock.mock.calls[0] ?? [];
    expect(sites.map((site) => site.url)).toContain(url);
    expect(target).toBe("_blank");
    expect(features).toBe("noopener,noreferrer");
    expect(screen.getByText(/Random pick:/)).toBeInTheDocument();
    expect(getGameStats().boredPicks).toBe(1);
    expect(await screen.findByText("No messages yet")).toBeInTheDocument();
  });

  it("opens Site Tinder from the games grid and records kept and skipped sites", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ messages: [] })));
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Play Site Tinder" }));

    expect(screen.getByRole("heading", { name: "Site Tinder" })).toBeInTheDocument();
    expect(screen.getByText(/^Card 1 of \d+$/)).toBeInTheDocument();

    const firstCard = screen.getByRole("article");
    const keptName = within(firstCard).getByRole("heading", { level: 3 }).textContent ?? "";
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));

    expect(screen.getByRole("status")).toHaveTextContent(`Kept ${keptName}.`);
    expect(screen.getByText(/^Card 2 of \d+$/)).toBeInTheDocument();
    const keepsPanel = screen.getByRole("complementary");
    expect(within(keepsPanel).getByRole("link", { name: keptName })).toBeInTheDocument();

    const secondCard = screen.getByRole("article");
    const skippedName = within(secondCard).getByRole("heading", { level: 3 }).textContent ?? "";
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));

    expect(screen.getByRole("status")).toHaveTextContent(`Skipped ${skippedName}.`);
    expect(within(keepsPanel).queryByRole("link", { name: skippedName })).toBeNull();

    const stats = getGameStats();
    expect(stats.siteTinderKept).toBe(1);
    expect(stats.siteTinderSkipped).toBe(1);
    expect(stats.keptSites).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "All games" }));
    expect(screen.getByRole("button", { name: "Play Site Tinder" })).toBeInTheDocument();
  });

  it("counts a full Site Tinder deck as one round", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ messages: [] })));
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Play Site Tinder" }));
    const deckSize = buildTinderDeck(sites).length;
    expect(deckSize).toBe(18);

    for (let card = 0; card < deckSize; card += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    }

    expect(screen.getByRole("heading", { name: "That was the whole deck" })).toBeInTheDocument();
    const stats = getGameStats();
    expect(stats.siteTinderSkipped).toBe(deckSize);
    expect(stats.siteTinderDecks).toBe(1);
    expect(stats.siteTinderKept).toBe(0);
  });

  it("casts a real weekly vote when a site is kept in Site Tinder", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const firstSite = buildTinderDeck(sites, { random: () => 0 })[0]!;
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      if (input === "/api/directory" && init?.method === "POST") {
        return Promise.resolve(
          jsonResponse({ ok: true, voted: true, votes: 1, week: 0, weekVotes: 1 }),
        );
      }
      return Promise.resolve(jsonResponse({ messages: [] }));
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Play Site Tinder" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));

    expect(
      await screen.findByText(`Kept ${firstSite.name}. +1 vote in this week's rank.`),
    ).toBeInTheDocument();
    const voteCall = fetchMock.mock.calls.find(
      ([input, init]) =>
        input === "/api/directory" && (init as RequestInit | undefined)?.method === "POST",
    );
    expect(voteCall).toBeDefined();
    expect(JSON.parse(String((voteCall?.[1] as RequestInit).body))).toEqual({
      action: "toggle-vote",
      url: firstSite.url,
    });
  });

  it("keeps an existing weekly vote when that site is kept in Site Tinder", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const firstSite = buildTinderDeck(sites, { random: () => 0 })[0]!;
    resetDirectoryStoreForTests({
      data: {
        votes: { [firstSite.url]: 3 },
        votedUrls: [firstSite.url],
        weekVotedUrls: [firstSite.url],
        weeklyVotes: { 0: { [firstSite.url]: 3 } },
      },
    });
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ messages: [] }));
    vi.stubGlobal("fetch", fetchMock);
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Play Site Tinder" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));

    expect(
      screen.getByRole("status"),
    ).toHaveTextContent(`Kept ${firstSite.name}. It already has your vote this week.`);
    const votePost = fetchMock.mock.calls.find(
      ([input, init]) =>
        input === "/api/directory" && (init as RequestInit | undefined)?.method === "POST",
    );
    expect(votePost).toBeUndefined();
  });

  it("opens This or That from the games grid and returns to all games", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ messages: [] })));
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Play This or That" }));

    expect(screen.getByRole("heading", { name: "This or That" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open a random site" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All games" }));

    expect(screen.getByRole("button", { name: "Open a random site" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play This or That" })).toBeInTheDocument();
    expect(await screen.findByText("No messages yet")).toBeInTheDocument();
  });

  it("shows the community chat below the games", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          messages: [
            {
              id: 1,
              name: "base31.org",
              body: "Welcome to the chat!",
              createdAt: "2026-12-16T12:00:00Z",
            },
          ],
        }),
      ),
    );
    render(<GamesContent />);

    expect(screen.getByRole("heading", { name: "Community chat" })).toBeInTheDocument();
    expect(await screen.findByText("Welcome to the chat!")).toBeInTheDocument();
  });
});
