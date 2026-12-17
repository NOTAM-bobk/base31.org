import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThisOrThatGame } from "@/components/this-or-that-game";
import { sites } from "@/data/sites";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";
import { pickDuelPair } from "@/lib/this-or-that";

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
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("pickDuelPair", () => {
  it("picks two different sites and avoids the current pair on the next draw", () => {
    const first = pickDuelPair(sites, { random: () => 0 });
    expect(first?.map((site) => site.url)).toEqual([sites[0]?.url, sites[1]?.url]);

    const second = pickDuelPair(sites, {
      excludeUrls: first!.map((site) => site.url),
      random: () => 0,
    });
    expect(second?.map((site) => site.url)).toEqual([sites[2]?.url, sites[3]?.url]);
    expect(second![0].url).not.toBe(second![1].url);
  });

  it("returns null when there are fewer than two sites", () => {
    expect(pickDuelPair([])).toBeNull();
    expect(pickDuelPair(sites.slice(0, 1))).toBeNull();
  });
});

describe("ThisOrThatGame", () => {
  it("shows two choices, casts one real vote, and deals a new pair", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        ok: true,
        voted: true,
        votes: 1,
        votedUrls: [DUST_URL],
        week: 12,
        weekVotes: 1,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<ThisOrThatGame onClose={vi.fn()} />);

    const dustChoice = await screen.findByRole("button", { name: "Pick Dust Bot" });
    expect(
      screen.getByRole("button", { name: "Pick Crazy Frog AI Video Generator" }),
    ).toBeInTheDocument();

    fireEvent.click(dustChoice);

    expect(await screen.findByText("Vote cast for Dust Bot.")).toBeInTheDocument();
    expect(screen.getByText(/Now #\d+ this week with 1 vote\./)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/directory",
      expect.objectContaining({ method: "POST" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(init.body))).toEqual({
      action: "toggle-vote",
      url: DUST_URL,
    });
    expect(dustChoice).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Next pair" }));

    expect(
      await screen.findByRole("button", { name: "Pick Bulin 47 AI Video Generator" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Match 2")).toBeInTheDocument();
    expect(screen.queryByText("Vote cast for Dust Bot.")).toBeNull();
  });

  it("does not remove an existing vote when that site is picked", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    resetDirectoryStoreForTests({
      data: {
        votes: { [DUST_URL]: 2 },
        votedUrls: [DUST_URL],
        weeklyVotes: { 0: { [DUST_URL]: 2 } },
      },
    });

    render(<ThisOrThatGame onClose={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "Pick Dust Bot" }));

    expect(await screen.findByText("Dust Bot already has your vote.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps both choices open and explains a failed vote", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(jsonResponse({ error: "Could not save your vote right now." }, 503)),
    );

    render(<ThisOrThatGame onClose={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "Pick Dust Bot" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save your vote right now.",
    );
    expect(screen.getByRole("button", { name: "Pick Dust Bot" })).toBeEnabled();
    expect(screen.queryByText("Vote cast for Dust Bot.")).toBeNull();
  });

  it("supports left and right arrow keys when no control has focus", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        ok: true,
        voted: true,
        votes: 1,
        votedUrls: [DUST_URL],
        week: 12,
        weekVotes: 1,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<ThisOrThatGame onClose={vi.fn()} />);
    await screen.findByRole("button", { name: "Pick Dust Bot" });

    fireEvent.keyDown(window, { key: "ArrowLeft" });

    expect(await screen.findByText("Vote cast for Dust Bot.")).toBeInTheDocument();
  });

  it("keeps arrow shortcuts working right after Next pair", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const dimeUrl = sites[3]?.url ?? "";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({
          ok: true,
          voted: true,
          votes: 1,
          votedUrls: [DUST_URL],
          week: 12,
          weekVotes: 1,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          ok: true,
          voted: true,
          votes: 1,
          votedUrls: [DUST_URL, dimeUrl],
          week: 12,
          weekVotes: 1,
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<ThisOrThatGame onClose={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "Pick Dust Bot" }));
    await screen.findByText("Vote cast for Dust Bot.");
    fireEvent.click(screen.getByRole("button", { name: "Next pair" }));

    const nextLeft = await screen.findByRole("button", {
      name: "Pick Bulin 47 AI Video Generator",
    });
    expect(nextLeft).toHaveFocus();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "ArrowRight" });

    expect(
      await screen.findByText("Vote cast for Dime Dime Baby AI Generator."),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
