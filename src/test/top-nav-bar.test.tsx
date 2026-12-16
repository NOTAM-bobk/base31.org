import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TopNavBar } from "@/components/ui/top-nav-bar";

afterEach(cleanup);

describe("navigation selection", () => {
  it("starts on Discover at index zero", () => {
    render(<TopNavBar />);
    expect(
      screen.getAllByRole("button").map((button) => button.getAttribute("aria-pressed")),
    ).toEqual(["true", "false", "false", "false", "false"]);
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
