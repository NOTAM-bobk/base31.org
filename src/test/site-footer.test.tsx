import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteFooter } from "@/components/site-footer";

afterEach(cleanup);

const VCL_HREF =
  "https://vibecodinglist.com/projects/base31-org?utm_source=vcl_badge&utm_medium=builder_site&utm_campaign=listed_badge&utm_content=base31-org";

describe("SiteFooter", () => {
  it("keeps the newsletter signup and all footer content in the doodle layout", () => {
    render(<SiteFooter />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "BASE31" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Fresh sites in your inbox" })).toBeInTheDocument();
    expect(screen.getByText("Newsletter")).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Subscribe" })).toBeInTheDocument();

    const footerNav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(footerNav).getByRole("link", { name: "Discover" })).toHaveAttribute("href", "/");
    expect(within(footerNav).getByRole("link", { name: "Categories" })).toHaveAttribute(
      "href",
      "/categories",
    );
    expect(within(footerNav).getByRole("link", { name: "All sites" })).toHaveAttribute(
      "href",
      "/#all-sites",
    );
    expect(within(footerNav).getByRole("link", { name: "Promising directories" })).toHaveAttribute(
      "href",
      "/#promising-directories",
    );
    expect(within(footerNav).getByRole("link", { name: "Games & puzzles" })).toHaveAttribute(
      "href",
      "/categories/games",
    );
    expect(within(footerNav).getByRole("link", { name: "Creative & design" })).toHaveAttribute(
      "href",
      "/categories/design",
    );
    expect(within(footerNav).getByRole("link", { name: "Submit a site" })).toHaveAttribute(
      "href",
      "/submit",
    );
    expect(within(footerNav).getByRole("link", { name: "Badge" })).toHaveAttribute(
      "href",
      "/badge",
    );

    expect(screen.getByRole("link", { name: "Browse all sites" })).toHaveAttribute(
      "href",
      "/#all-sites",
    );
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("link", { name: "Editorial Policy" })).toHaveAttribute(
      "href",
      "/editorial-policy",
    );
    expect(screen.getByRole("link", { name: "Sitemap" })).toHaveAttribute("href", "/sitemap.xml");
    const copyright = screen.getByText("© 2026 base31.org.");
    expect(copyright).toBeInTheDocument();
    expect(copyright.parentElement).toHaveTextContent(/Launched \d+ days.* ago/);
    expect(screen.getByRole("button", { name: /Back to top/i })).toBeInTheDocument();
  });

  it("keeps the launch badge links in the initial markup", () => {
    render(<SiteFooter />);

    const vcl = screen.getAllByRole("link", { name: "Featured on VibeCodingList" });
    expect(vcl.length).toBeGreaterThan(0);
    expect(vcl[0]).toHaveAttribute("href", VCL_HREF);

    const frog = screen.getAllByRole("link", {
      name: "Monitor your Domain Rating with FrogDR",
    });
    expect(frog.length).toBeGreaterThan(0);
    expect(frog[0]).toHaveAttribute("href", "https://frogdr.com/base31.org?utm_source=base31.org");

    const startupBenchmarks = screen.getAllByRole("link", {
      name: "Listed on Startup Benchmarks",
    });
    expect(startupBenchmarks.length).toBeGreaterThan(0);
    expect(startupBenchmarks[0]).toHaveAttribute(
      "href",
      "https://startupbenchmarks.com/product/base31-org",
    );

    const aura = screen.getAllByRole("link", { name: "Featured on Aura++" });
    expect(aura.length).toBeGreaterThan(0);
    expect(aura[0]).toHaveAttribute(
      "href",
      "https://auraplusplus.com/projects/base31-indie-web-directory",
    );

    const openHunts = screen.getAllByRole("link", { name: "OpenHunts Club Member" });
    expect(openHunts.length).toBeGreaterThan(0);
    expect(openHunts[0]).toHaveAttribute("href", "https://openhunts.com");

    const aiHuntList = screen.getAllByRole("link", { name: "Featured on aihuntlist.com" });
    expect(aiHuntList.length).toBeGreaterThan(0);
    expect(aiHuntList[0]).toHaveAttribute("href", "https://aihuntlist.com/tool/discoverrank");

    const uno = screen.getAllByRole("link", { name: "Listed on Uno Directory" });
    expect(uno.length).toBeGreaterThan(0);
    expect(uno[0]).toHaveAttribute("href", "https://uno.directory");
  });
});
