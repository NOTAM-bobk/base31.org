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

function findImage(container: HTMLElement, srcPrefix: string): HTMLImageElement | undefined {
  return Array.from(container.querySelectorAll("img")).find((image) =>
    image.getAttribute("src")?.startsWith(srcPrefix),
  );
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
  it("loads a screenshot and favicon through proxies, links to the site, and shows its category", () => {
    const site = sites.find((candidate) => candidate.url === DUST_URL);
    expect(site).toBeDefined();

    const { container } = render(<SiteCard site={site!} />);

    const screenshot = findImage(container, "/api/screenshot?url=");
    expect(screenshot).not.toBeNull();
    expect(decodeURIComponent(screenshot?.getAttribute("src") ?? "")).toBe(
      `/api/screenshot?url=${DUST_URL}`,
    );
    expect(screenshot).toHaveAttribute("loading", "lazy");

    const favicon = findImage(container, "/api/image?url=");
    expect(favicon).not.toBeNull();
    expect(decodeURIComponent(favicon?.getAttribute("src") ?? "")).toContain(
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

  it("fades the real screenshot in after it loads", () => {
    const site = sites.find((candidate) => candidate.url === DUST_URL)!;
    const { container } = render(<SiteCard site={site} />);

    const screenshot = findImage(container, "/api/screenshot?url=");
    expect(screenshot).not.toBeNull();
    expect(screenshot).toHaveClass("opacity-0");
    expect(screen.queryByText("Preview unavailable")).toBeNull();

    fireEvent.load(screenshot!);

    expect(screenshot).toHaveClass("opacity-100");
    expect(screen.queryByText("Preview unavailable")).toBeNull();
  });

  it("shows a clean category fallback when the screenshot fails", () => {
    const site = sites.find((candidate) => candidate.url === DUST_URL)!;
    const { container } = render(<SiteCard site={site} />);

    const screenshot = findImage(container, "/api/screenshot?url=");
    expect(screenshot).not.toBeNull();

    fireEvent.error(screenshot!);

    expect(findImage(container, "/api/screenshot?url=")).toBeUndefined();
    expect(screen.getByText("Preview unavailable")).toBeInTheDocument();
    expect(screen.getAllByText("Dust Bot").length).toBeGreaterThan(0);
    expect(screen.getAllByText("crokocat.com")).toHaveLength(2);
  });

  it("shows the plain fallback without a screenshot request when a preview has no link yet", () => {
    const { container } = render(
      <SiteCard site={{ name: "Your site", url: "", description: "" }} preview />,
    );

    expect(findImage(container, "/api/screenshot?url=")).toBeUndefined();
    expect(screen.queryByText("Preview unavailable")).toBeNull();
    expect(screen.getAllByText("your-site.com")).toHaveLength(2);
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

    const first = findImage(container, "/api/image?url=");
    expect(first).not.toBeNull();
    fireEvent.error(first!);

    const second = findImage(container, "/api/image?url=");
    expect(second).not.toBeNull();
    expect(decodeURIComponent(second?.getAttribute("src") ?? "")).toContain(
      "https://icons.duckduckgo.com/ip3/zeta.example.ico",
    );
    fireEvent.error(second!);

    expect(findImage(container, "/api/image?url=")).toBeUndefined();
    expect(screen.getByText("Z")).toBeInTheDocument();
  });
});
