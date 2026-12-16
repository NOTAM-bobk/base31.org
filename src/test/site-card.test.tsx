import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SiteCard } from "@/components/site-card";
import { sites } from "@/data/sites";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";

beforeEach(() => {
  resetDirectoryStoreForTests();
});

afterEach(cleanup);

describe("SiteCard", () => {
  it("proxies favicons, links to the site, and shows its category inside the card", () => {
    const site = sites.find((candidate) => candidate.url === "https://crokocat.com/game/dustbot/");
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

    expect(
      screen.getByRole("button", { name: /Vote for Dust Bot, 286 votes/ }),
    ).toBeInTheDocument();
  });

  it("toggles a card vote and saves it on this device", () => {
    const site = sites.find((candidate) => candidate.url === "https://crokocat.com/game/dustbot/")!;
    render(<SiteCard site={site} />);

    const vote = screen.getByRole("button", { name: /Vote for Dust Bot, 286 votes/ });
    fireEvent.click(vote);

    const pressed = screen.getByRole("button", {
      name: /Remove your vote for Dust Bot, 287 votes/,
    });
    expect(pressed).toHaveAttribute("aria-pressed", "true");

    const stored = JSON.parse(window.localStorage.getItem("newbase.directory.v1") ?? "{}") as {
      votedUrls?: string[];
    };
    expect(stored.votedUrls).toContain(site.url);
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
