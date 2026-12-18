import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LaunchBadgesMarquee } from "@/components/launch-badges-marquee";

afterEach(cleanup);

const VCL_HREF =
  "https://vibecodinglist.com/projects/base31-org?utm_source=vcl_badge&utm_medium=builder_site&utm_campaign=listed_badge&utm_content=base31-org";

describe("LaunchBadgesMarquee", () => {
  it("renders the VibeCodingList Featured badge as a real link with its tracking URL", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", { name: "Featured on VibeCodingList" });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute("href", VCL_HREF);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute(
      "src",
      "https://vibecodinglist.com/assets/embed-widget/featured-on-badge-dark.png",
    );
    expect(image).toHaveAttribute("alt", "Featured on VibeCodingList");
    expect(image).toHaveAttribute("width", "200");
    expect(image).toHaveAttribute("height", "51");
  });

  it("renders the FrogDR badge link with its image", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", {
      name: "Monitor your Domain Rating with FrogDR",
    });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute("href", "https://frogdr.com/base31.org?utm_source=base31.org");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute("src", "https://frogdr.com/base31.org/badge-white.svg");
    expect(image).toHaveAttribute("alt", "Monitor your Domain Rating with FrogDR");
    expect(image).toHaveAttribute("width", "250");
    expect(image).toHaveAttribute("height", "54");
  });
});
