import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RankContent } from "@/components/rank-content";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";

const COAT_CHECK_URL = "https://milly.one/the-coat-check";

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
    expect(screen.getByText(/Totals update for every visitor/)).toBeInTheDocument();
    expect(screen.queryByText(/Placeholder/i)).toBeNull();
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
