import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SiteDirectory } from "@/components/site-directory";
import type { DirectorySite } from "@/data/rank";
import { sites } from "@/data/sites";
import { filterDirectorySites } from "@/lib/directory-filter";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";

function siteByUrl(url: string): DirectorySite {
  const site = sites.find((candidate) => candidate.url === url);
  if (!site) throw new Error(`Missing fixture site: ${url}`);
  return site;
}

const SAMPLE_SITES: DirectorySite[] = [
  siteByUrl("https://milly.one/the-coat-check"),
  siteByUrl("https://crokocat.com/game/dustbot/"),
  siteByUrl("https://typingtest.si/"),
  siteByUrl("https://jaellefrancoeur.com/"),
  siteByUrl("https://cargames.si/"),
];

beforeEach(() => {
  resetDirectoryStoreForTests();
});

afterEach(() => {
  cleanup();
});

describe("directory search and filters", () => {
  it("matches words across names, descriptions, links, and categories without case or accents", () => {
    expect(filterDirectorySites(SAMPLE_SITES, "TYPING").map((site) => site.name)).toEqual([
      "TypingTest.si",
    ]);
    expect(filterDirectorySites(SAMPLE_SITES, "logic game").map((site) => site.name)).toEqual([
      "The Coat Check",
    ]);
    expect(filterDirectorySites(SAMPLE_SITES, "jaelle").map((site) => site.name)).toEqual([
      "Jaëlle Francoeur Photographie",
    ]);
    expect(filterDirectorySites(SAMPLE_SITES, "saguenay").map((site) => site.name)).toEqual([
      "Jaëlle Francoeur Photographie",
    ]);
    expect(filterDirectorySites(SAMPLE_SITES, "cargames.si").map((site) => site.name)).toEqual([
      "CarGames.si",
    ]);
    expect(filterDirectorySites(SAMPLE_SITES, "productivity").map((site) => site.name)).toEqual([
      "TypingTest.si",
    ]);
    expect(filterDirectorySites(SAMPLE_SITES, "typing games")).toEqual([]);
  });

  it("combines a category filter with search", () => {
    expect(filterDirectorySites(SAMPLE_SITES, "", "games").map((site) => site.name)).toEqual([
      "The Coat Check",
      "Dust Bot",
    ]);
    expect(
      filterDirectorySites(SAMPLE_SITES, "typing", "productivity").map((site) => site.name),
    ).toEqual(["TypingTest.si"]);
    expect(filterDirectorySites(SAMPLE_SITES, "typing", "games")).toEqual([]);
  });

  it("filters the rendered directory as the visitor types and updates category counts", () => {
    render(<SiteDirectory sites={SAMPLE_SITES} />);

    expect(screen.getAllByRole("article")).toHaveLength(SAMPLE_SITES.length);
    expect(screen.getByRole("status")).toHaveTextContent("5 sites in the directory");

    const search = screen.getByRole("searchbox", { name: "Search sites" });
    fireEvent.change(search, { target: { value: "typing" } });

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "TypingTest.si" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 of 5 sites");
    expect(screen.getByRole("button", { name: /Productivity/ })).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: /Games & puzzles/ })).toHaveTextContent("0");

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getAllByRole("article")).toHaveLength(SAMPLE_SITES.length);
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();

    fireEvent.change(search, { target: { value: "typing" } });
    fireEvent.keyDown(search, { key: "Escape" });
    expect(screen.getAllByRole("article")).toHaveLength(SAMPLE_SITES.length);
    expect(search).toHaveValue("");
  });

  it("filters by category, shows an empty state for no matches, and clears both filters", () => {
    render(<SiteDirectory sites={SAMPLE_SITES} />);

    const gamesButton = screen.getByRole("button", { name: /Games & puzzles/ });
    fireEvent.click(gamesButton);

    expect(gamesButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^All/ })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 of 5 sites");

    const search = screen.getByRole("searchbox", { name: "Search sites" });
    fireEvent.change(search, { target: { value: "typing" } });

    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "No sites in Games & puzzles match “typing”",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 0 of 5 sites");

    fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));

    expect(screen.getAllByRole("article")).toHaveLength(SAMPLE_SITES.length);
    expect(search).toHaveValue("");
    expect(gamesButton).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: /^All/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("5 sites in the directory");
  });

  it("offers the same category filter through the compact select", () => {
    render(<SiteDirectory sites={SAMPLE_SITES} />);

    const select = screen.getByRole("combobox", { name: "Filter by category" });
    fireEvent.change(select, { target: { value: "productivity" } });

    expect(select).toHaveValue("productivity");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "TypingTest.si" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 of 5 sites");
  });
});
