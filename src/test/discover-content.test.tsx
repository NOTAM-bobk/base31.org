import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DiscoverContent } from "@/components/discover-content";
import { getCategoriesForSite } from "@/data/categories";
import { sites } from "@/data/sites";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";
import type { UserSubmission } from "@/lib/directory-types";
import { validateSiteDescription } from "@/lib/site-url";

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

const LIVE_SUBMISSION: UserSubmission = {
  id: "sub-fresh",
  name: "Fresh Find",
  url: "https://fresh-find.example/",
  description: "A small game about a dusty robot and its many hats.",
  category: "media",
  categories: ["media"],
  createdAt: 1_790_000_000_000,
};

beforeEach(() => {
  resetDirectoryStoreForTests({ data: { submissions: [LIVE_SUBMISSION] } });
});

afterEach(() => {
  cleanup();
});

describe("DiscoverContent", () => {
  it("keeps live submissions out of the curated front-page rows", () => {
    render(<DiscoverContent onOpenCategories={() => {}} />);

    const newRow = document.getElementById("new-and-noteworthy");
    expect(newRow).not.toBeNull();
    expect(within(newRow as HTMLElement).queryByText("Fresh Find")).toBeNull();
    expect(within(newRow as HTMLElement).getAllByText("Dust Bot").length).toBeGreaterThan(0);

    // The live submission sits in the Play group (Music & media) but must not
    // appear in the curated Play row.
    const playRow = document.getElementById("play-in-your-browser");
    expect(playRow).not.toBeNull();
    expect(within(playRow as HTMLElement).queryByText("Fresh Find")).toBeNull();

    const allSitesSection = screen.getByRole("heading", { name: "All sites" }).closest("section");
    expect(allSitesSection).not.toBeNull();
    expect(
      within(allSitesSection as HTMLElement).getAllByText("Fresh Find").length,
    ).toBeGreaterThan(0);
  });

  it("lists base31.org as a hand-picked directory with a real description", () => {
    const base31 = sites.find((site) => site.url === "https://www.base31.org/");
    expect(base31).toBeDefined();
    expect(base31!.description).toContain("hand-picked directory");
    expect(validateSiteDescription(base31!.description)).toBeNull();

    const base31Categories = getCategoriesForSite(base31!);
    expect(base31Categories.map((category) => category.slug)).toEqual(["directories"]);
    expect(base31Categories.every((category) => category.group !== "Play")).toBe(true);
  });
});
