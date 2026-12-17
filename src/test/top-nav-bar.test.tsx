import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

afterEach(cleanup);

describe("navigation selection", () => {
  it("starts on Discover at index zero", () => {
    render(<TopNavBar />);
    expect(
      screen.getAllByRole("button").map((button) => button.getAttribute("aria-pressed")),
    ).toEqual(["true", "false", "false", "false", "false", null]);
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

describe("three-dot side menu", () => {
  it("opens a side menu with search, blog, submit and about actions", async () => {
    const onSearch = vi.fn();
    render(<TopNavBar onSearch={onSearch} />);

    const trigger = screen.getByRole("button", { name: "Open menu" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);

    expect(screen.getByRole("dialog", { name: "Newbase" })).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /^Search/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Blog/ })).toHaveAttribute("href", "/blog");
    expect(screen.getByRole("link", { name: /^Submit a site/ })).toHaveAttribute(
      "href",
      "/submit",
    );
    expect(screen.getByRole("link", { name: /^About us/ })).toHaveAttribute("href", "/about");

    fireEvent.click(screen.getByRole("button", { name: /^Search/ }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes the side menu from its close button", async () => {
    render(<TopNavBar />);

    const trigger = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Newbase" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  });
});
