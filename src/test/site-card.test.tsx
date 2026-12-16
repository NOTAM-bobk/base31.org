import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteCard } from "@/components/site-card";
import { sites } from "@/data/sites";
import { getDirectoryState, resetDirectoryStoreForTests } from "@/lib/directory-store";

const DUST_URL = "https://crokocat.com/game/dustbot/";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  resetDirectoryStoreForTests({ data: { votes: { [DUST_URL]: 4 } } });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SiteCard", () => {
  it("proxies favicons, links to the site, and shows its category inside the card", () => {
    const site = sites.find((candidate) => candidate.url === DUST_URL);
    expect(site).toBeDefined();

    const { container } = render(<SiteCard site={site!} />);
    const img = container.querySelector("img");
    expect(img).not.toBeNull();

    const src = img?.getAttribute("src") ?? "";
    expect(src.startsWith("/api/image?url=")).toBe(true);
    expect(decodeURIComponent(src)).toContain(
      "https://www.google.com/s2/favicons?domain=crokocat.com",
    );

    const tag = screen.getByText("Games & puzzles");
    expect(tag.closest("a")).toBeNull();
    expect(tag.closest("article")).not.toBeNull();

    const link = screen.getByRole("link", { name: "Dust Bot" });
    expect(link).toHaveAttribute("href", site!.url);
    expect(link).toHaveAttribute("target", "_blank");

    expect(screen.getByRole("button", { name: "Vote for Dust Bot, 4 votes" })).toBeInTheDocument();
  });

  it("sends a card vote to the shared backend and updates the count", async () => {
    const site = sites.find((candidate) => candidate.url === DUST_URL)!;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, voted: true, votes: 5, votedUrls: [site.url] }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<SiteCard site={site} />);

    fireEvent.click(screen.getByRole("button", { name: "Vote for Dust Bot, 4 votes" }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Remove your vote for Dust Bot, 5 votes" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
    expect(getDirectoryState().votedUrls).toContain(site.url);
    expect(getDirectoryState().votes[site.url]).toBe(5);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/directory",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("rolls back the vote and shows an error when the backend rejects it", async () => {
    const site = sites.find((candidate) => candidate.url === DUST_URL)!;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: "Could not save your vote right now." }, 503));
    vi.stubGlobal("fetch", fetchMock);

    render(<SiteCard site={site} />);

    fireEvent.click(screen.getByRole("button", { name: "Vote for Dust Bot, 4 votes" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Vote for Dust Bot, 4 votes" })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    });
    expect(getDirectoryState().votedUrls).toEqual([]);
    expect(getDirectoryState().votes[site.url]).toBe(4);
  });

  it("falls back to the initial letter when both favicon sources fail", () => {
    const site = { name: "Zeta Lab", url: "https://zeta.example/", description: "Example site" };
    const { container } = render(<SiteCard site={site} />);

    const first = container.querySelector("img");
    expect(first).not.toBeNull();
    fireEvent.error(first!);

    const second = container.querySelector("img");
    expect(second).not.toBeNull();
    expect(decodeURIComponent(second?.getAttribute("src") ?? "")).toContain(
      "https://icons.duckduckgo.com/ip3/zeta.example.ico",
    );
    fireEvent.error(second!);

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("Z")).toBeInTheDocument();
  });
});
