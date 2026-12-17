import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GamesContent } from "@/components/games-content";
import { sites } from "@/data/sites";
import { resetDirectoryStoreForTests } from "@/lib/directory-store";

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

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  resetDirectoryStoreForTests();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GamesContent", () => {
  it("opens a random directory site in a new tab from the Bored button", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ messages: [] })));
    const openMock = vi.spyOn(window, "open").mockImplementation(() => null);
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Open a random site" }));

    expect(openMock).toHaveBeenCalledTimes(1);
    const [url, target, features] = openMock.mock.calls[0] ?? [];
    expect(sites.map((site) => site.url)).toContain(url);
    expect(target).toBe("_blank");
    expect(features).toBe("noopener,noreferrer");
    expect(screen.getByText(/Random pick:/)).toBeInTheDocument();
    expect(await screen.findByText("No messages yet")).toBeInTheDocument();
  });

  it("opens This or That from the games grid and returns to all games", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ messages: [] })));
    render(<GamesContent />);

    fireEvent.click(screen.getByRole("button", { name: "Play This or That" }));

    expect(screen.getByRole("heading", { name: "This or That" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open a random site" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All games" }));

    expect(screen.getByRole("button", { name: "Open a random site" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play This or That" })).toBeInTheDocument();
    expect(await screen.findByText("No messages yet")).toBeInTheDocument();
  });

  it("shows the community chat below the games", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          messages: [
            {
              id: 1,
              name: "base31.org",
              body: "Welcome to the chat!",
              createdAt: "2026-12-16T12:00:00Z",
            },
          ],
        }),
      ),
    );
    render(<GamesContent />);

    expect(screen.getByRole("heading", { name: "Community chat" })).toBeInTheDocument();
    expect(await screen.findByText("Welcome to the chat!")).toBeInTheDocument();
  });
});
