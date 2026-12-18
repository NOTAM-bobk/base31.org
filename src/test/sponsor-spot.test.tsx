import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SponsorSpot } from "@/components/discover-content";
import { LEGAL_CONTACT_EMAIL } from "@/data/legal";

afterEach(cleanup);

describe("SponsorSpot", () => {
  it("shows the open sponsor spot with a contact link", () => {
    render(<SponsorSpot />);

    expect(screen.getByText("Sponsor spot")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Put your project in front of people who love finding new sites.",
      }),
    ).toBeInTheDocument();

    const link = screen.getByRole("link", { name: "Ask about this spot" });
    expect(link.getAttribute("href")).toBe(
      `mailto:${LEGAL_CONTACT_EMAIL}?subject=${encodeURIComponent("Sponsor spot on base31.org")}`,
    );
    expect(screen.getByText(LEGAL_CONTACT_EMAIL)).toBeInTheDocument();
  });
});
