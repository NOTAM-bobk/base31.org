import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteCard } from "@/components/site-card";
import { sites } from "@/data/sites";

afterEach(cleanup);

describe("SiteCard", () => {
  it("proxies favicons and shows the category as plain text under the card", () => {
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
    expect(tag.tagName).toBe("P");
    expect(tag.className).not.toContain("rounded-full");
    expect(tag.closest("a")).toBeNull();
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
