import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { RankContent } from "@/components/rank-content";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";

const COAT_CHECK_URL = "https://milly.one/the-coat-check";

beforeEach(() => {
  resetDirectoryStoreForTests();
});

afterEach(cleanup);

function rankedNames() {
  return screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent?.trim())
    .slice(0, 3);
}

describe("Rank voting", () => {
  it("starts with real sites and tied top scores", () => {
    render(<RankContent />);

    expect(rankedNames()).toEqual(["Dust Bot", "The Coat Check", "SHITle"]);
    expect(screen.getAllByRole("button", { name: /286 votes/ })).toHaveLength(3);
    expect(screen.queryByText(/Placeholder/i)).toBeNull();
  });

  it("counts the vote, reorders the board, and removes the vote on a second click", () => {
    render(<RankContent />);

    fireEvent.click(screen.getByRole("button", { name: /Vote for The Coat Check, 286 votes/ }));

    expect(rankedNames()).toEqual(["The Coat Check", "Dust Bot", "SHITle"]);
    const pressed = screen.getByRole("button", {
      name: /Remove your vote for The Coat Check, 287 votes/,
    });
    expect(pressed).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText(/Voted for The Coat Check\. Now number 1 with 287 votes\./),
    ).toBeInTheDocument();

    fireEvent.click(pressed);

    expect(rankedNames()).toEqual(["Dust Bot", "The Coat Check", "SHITle"]);
    expect(
      screen.getByRole("button", { name: /Vote for The Coat Check, 286 votes/ }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("restores saved votes from this browser", () => {
    window.localStorage.setItem(
      "newbase.directory.v1",
      JSON.stringify({ votedUrls: [COAT_CHECK_URL], submissions: [] }),
    );

    render(<RankContent />);

    expect(rankedNames()[0]).toBe("The Coat Check");
    expect(
      screen.getByRole("button", { name: /Remove your vote for The Coat Check, 287 votes/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
