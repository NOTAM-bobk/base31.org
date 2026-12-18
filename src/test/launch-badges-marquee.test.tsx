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

  it("renders the Startup Benchmarks badge link with its image", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", { name: "Listed on Startup Benchmarks" });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute("href", "https://startupbenchmarks.com/product/base31-org");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute("src", "https://startupbenchmarks.com/assets/images/badge.png");
    expect(image).toHaveAttribute("alt", "Listed on Startup Benchmarks");
    expect(image).toHaveAttribute("height", "54");
  });

  it("renders the Aura++ badge link with its image and title", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", { name: "Featured on Aura++" });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute(
      "href",
      "https://auraplusplus.com/projects/base31-indie-web-directory",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("title", "View this project on Aura++");
    expect(link.getAttribute("rel")).toContain("noopener");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute(
      "src",
      "https://auraplusplus.com/images/badges/featured-on-light.svg",
    );
    expect(image).toHaveAttribute("alt", "Featured on Aura++");
    expect(image).toHaveAttribute("width", "150");
    expect(image).toHaveAttribute("height", "44");
  });

  it("renders the OpenHunts Club badge link with its image and title", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", { name: "OpenHunts Club Member" });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute("href", "https://openhunts.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("title", "OpenHunts Club");
    expect(link.getAttribute("rel")).toContain("noopener");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute("src", "https://cdn.openhunts.com/badges/club.webp");
    expect(image).toHaveAttribute("alt", "OpenHunts Club Member");
    expect(image).toHaveAttribute("width", "486");
    expect(image).toHaveAttribute("height", "105");
    expect(image).toHaveClass("w-[195px]", "h-auto");
  });

  it("renders the aihuntlist badge link with its image and rel", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", { name: "Featured on aihuntlist.com" });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute("href", "https://aihuntlist.com/tool/discoverrank");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute("src", "https://aihuntlist.com/badge-light.svg");
    expect(image).toHaveAttribute("alt", "Featured on aihuntlist.com");
    expect(image).toHaveAttribute("width", "200");
    expect(image).toHaveAttribute("height", "54");
    expect(image).toHaveClass("h-[54px]", "w-auto");
  });

  it("renders the Uno Directory badge link with its image and rel", () => {
    render(<LaunchBadgesMarquee />);

    const links = screen.getAllByRole("link", { name: "Listed on Uno Directory" });
    expect(links.length).toBeGreaterThan(0);

    const link = links[0]!;
    expect(link).toHaveAttribute("href", "https://uno.directory");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");

    const image = link.querySelector("img");
    expect(image).toHaveAttribute("src", "https://uno.directory/uno-directory.svg");
    expect(image).toHaveAttribute("alt", "Listed on Uno Directory");
    expect(image).toHaveAttribute("width", "120");
    expect(image).toHaveAttribute("height", "30");
    expect(image).toHaveClass("h-[30px]", "w-[120px]");
  });
});
