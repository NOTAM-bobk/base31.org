import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TopNavBar } from "@/components/ui/top-nav-bar";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
  window.localStorage.clear();
});

describe("navigation selection", () => {
  it("starts on Discover at index zero with search and menu buttons at the end", () => {
    render(<TopNavBar />);
    expect(
      screen.getAllByRole("button").map((button) => button.getAttribute("aria-pressed")),
    ).toEqual(["true", "false", "false", "false", "false", null, null]);
    expect(screen.getByRole("button", { name: "Search sites" })).toBeInTheDocument();
  });

  it("calls onSearch from the search button in the top nav", () => {
    const onSearch = vi.fn();
    render(<TopNavBar onSearch={onSearch} />);

    fireEvent.click(screen.getByRole("button", { name: "Search sites" }));

    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("reports the selected index to control Discover visibility", () => {
    const onSelect = vi.fn();
    render(<TopNavBar activeIndex={0} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Rank" }));
    expect(onSelect).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Discover" }));
    expect(onSelect).toHaveBeenLastCalledWith(0);
  });
});

describe("hamburger side menu", () => {
  it("opens a compact side menu with search, blog, submit and about actions", async () => {
    const onSearch = vi.fn();
    render(<TopNavBar onSearch={onSearch} />);

    const trigger = screen.getByRole("button", { name: "Open menu" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "base31.org" });
    expect(dialog).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(within(dialog).getByRole("button", { name: /^Search/ })).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /^Blog/ })).toHaveAttribute("href", "/blog");
    expect(within(dialog).getByRole("link", { name: /^Submit a site/ })).toHaveAttribute(
      "href",
      "/submit",
    );
    expect(within(dialog).getByRole("link", { name: /^About us/ })).toHaveAttribute(
      "href",
      "/about",
    );

    fireEvent.click(within(dialog).getByRole("button", { name: /^Search/ }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("switches light and dark mode from inside the menu", () => {
    render(<TopNavBar />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    const themeGroup = screen.getByRole("group", { name: "Theme" });
    expect(themeGroup).toBeInTheDocument();

    const lightButton = screen.getByRole("button", { name: "Light" });
    const darkButton = screen.getByRole("button", { name: "Dark" });
    expect(lightButton).toHaveAttribute("aria-pressed", "true");
    expect(darkButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(darkButton);

    expect(document.documentElement).toHaveClass("dark");
    expect(darkButton).toHaveAttribute("aria-pressed", "true");
    expect(lightButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(lightButton);

    expect(document.documentElement).not.toHaveClass("dark");
    expect(lightButton).toHaveAttribute("aria-pressed", "true");
  });

  it("closes the side menu from its close button", async () => {
    render(<TopNavBar />);

    const trigger = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "base31.org" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  });
});
