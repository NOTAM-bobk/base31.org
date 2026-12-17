import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RankContent } from "@/components/rank-content";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";
import { LAUNCHED_AT_MS } from "@/lib/launch-time";
import { formatRankWeekRange, RANK_WEEK_MS, rankWeekIndexAt } from "@/lib/rank-weeks";

const COAT_CHECK_URL = "https://milly.one/the-coat-check";
const DUST_URL = "https://crokocat.com/game/dustbot/";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  resetDirectoryStoreForTests();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function rankedNames() {
  return screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent?.trim())
    .slice(0, 3);
}

describe("Rank voting", () => {
  it("starts with real sites at zero votes, in curated order", () => {
    render(<RankContent />);

    expect(rankedNames()).toEqual([
      "Dust Bot",
      "Crazy Frog AI Video Generator",
      "Bulin 47 AI Video Generator",
    ]);
    expect(screen.getByRole("button", { name: "Vote for Dust Bot, 0 votes" })).toBeInTheDocument();
    expect(screen.queryByText(/One vote per site/)).toBeNull();
    expect(screen.queryByText(/Totals update for every visitor/)).toBeNull();
    expect(screen.queryByText(/Placeholder/i)).toBeNull();
  });

  it("switches between seven-day weeks from launch and keeps closed weeks read-only", () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + 2 * RANK_WEEK_MS + 60_000);
    resetDirectoryStoreForTests({
      data: {
        votes: { [COAT_CHECK_URL]: 5, [DUST_URL]: 4 },
        weeklyVotes: {
          1: { [DUST_URL]: 3, [COAT_CHECK_URL]: 1 },
          2: { [COAT_CHECK_URL]: 2, [DUST_URL]: 1 },
        },
      },
    });

    render(<RankContent />);

    expect(screen.getByText("Week 3")).toBeInTheDocument();
    expect(screen.getByText(formatRankWeekRange(2))).toBeInTheDocument();
    expect(rankedNames()[0]).toBe("The Coat Check");
    expect(screen.getByText("Leading this week")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Vote for The Coat Check, 2 votes" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next week" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Previous week" }));

    expect(screen.getByText("Week 2")).toBeInTheDocument();
    expect(screen.getByText(formatRankWeekRange(1))).toBeInTheDocument();
    expect(rankedNames()[0]).toBe("Dust Bot");
    expect(screen.getByText("Top in week 2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Vote for The Coat Check/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Previous week" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next week" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Previous week" }));

    expect(screen.getByText("Week 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous week" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Next week" }));
    fireEvent.click(screen.getByRole("button", { name: "Next week" }));

    expect(screen.getByText("Week 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next week" })).toBeDisabled();
  });

  it("sends a vote, reorders the board, and removes the vote on a second click", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, voted: true, votes: 1, votedUrls: [COAT_CHECK_URL] }),
      )
      .mockResolvedValueOnce(jsonResponse({ ok: true, voted: false, votes: 0, votedUrls: [] }));
    vi.stubGlobal("fetch", fetchMock);

    render(<RankContent />);

    fireEvent.click(screen.getByRole("button", { name: "Vote for The Coat Check, 0 votes" }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Remove your vote for The Coat Check, 1 vote" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
    expect(rankedNames()).toEqual(["The Coat Check", "Dust Bot", "Crazy Frog AI Video Generator"]);
    expect(
      screen.getByText("Voted for The Coat Check. Now number 1 with 1 vote."),
    ).toBeInTheDocument();

    const postCall = fetchMock.mock.calls[0];
    expect(postCall?.[0]).toBe("/api/directory");
    expect(JSON.parse(String((postCall?.[1] as RequestInit).body))).toEqual({
      action: "toggle-vote",
      url: COAT_CHECK_URL,
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Remove your vote for The Coat Check, 1 vote" }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Vote for The Coat Check, 0 votes" }),
      ).toHaveAttribute("aria-pressed", "false");
    });
    expect(rankedNames()).toEqual([
      "Dust Bot",
      "Crazy Frog AI Video Generator",
      "Bulin 47 AI Video Generator",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows an earlier week's vote as not yet voted in the open week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + 4 * RANK_WEEK_MS + 60_000);
    const currentWeek = rankWeekIndexAt(Date.now());
    resetDirectoryStoreForTests({
      data: {
        votes: { [COAT_CHECK_URL]: 1 },
        votedUrls: [COAT_CHECK_URL],
        weekVotedUrls: [],
        weeklyVotes: { [currentWeek - 1]: { [COAT_CHECK_URL]: 1 } },
      },
    });

    render(<RankContent />);

    expect(
      screen.getByRole("button", { name: "Vote for The Coat Check, 0 votes" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: /Remove your vote/ })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Previous week" }));

    expect(screen.getByText("Top in week 4")).toBeInTheDocument();
    expect(
      screen.getByText("1 vote for The Coat Check. Voting is closed for this week."),
    ).toBeInTheDocument();
  });

  it("rolls the live week over at the boundary while the page stays open", () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + 3 * RANK_WEEK_MS - 1_000);

    render(<RankContent />);
    expect(screen.getByText("Week 3")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2_000);
    });

    expect(screen.getByText("Week 4")).toBeInTheDocument();
    expect(screen.getByText("This week")).toBeInTheDocument();
  });

  it("restores shared totals and this visitor's votes from the backend", async () => {
    const dustUrl = "https://crokocat.com/game/dustbot/";
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        votes: { [COAT_CHECK_URL]: 3, [dustUrl]: 2 },
        votedUrls: [COAT_CHECK_URL],
        submissions: [],
        mySubmissionIds: [],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    resetDirectoryStoreForTests({ autoLoad: true });

    render(<RankContent />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Remove your vote for The Coat Check, 3 votes" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
    expect(rankedNames()[0]).toBe("The Coat Check");
    expect(screen.getByRole("button", { name: "Vote for Dust Bot, 2 votes" })).toBeInTheDocument();
  });
});
