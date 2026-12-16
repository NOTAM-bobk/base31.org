import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LaunchTimer } from "@/components/launch-timer";
import { NewsletterForm } from "@/components/newsletter-form";
import { LAUNCHED_AT_MS } from "@/lib/launch-time";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("NewsletterForm", () => {
  it("shows a validation error for an invalid email without calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<NewsletterForm />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Enter a valid email address.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("subscribes with a normalized email and shows a success message", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ ok: true, alreadySubscribed: false }, 201));
    vi.stubGlobal("fetch", fetchMock);
    render(<NewsletterForm />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "  Reader@Example.com " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("You're on the list. Watch your inbox.");
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/newsletter",
      expect.objectContaining({ method: "POST" }),
    );
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(init.body))).toEqual({ email: "reader@example.com" });
    expect(screen.getByLabelText("Email address")).toHaveValue("");
  });

  it("shows the server error when signup fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          jsonResponse({ error: "Newsletter signup is not available right now." }, 503),
        ),
    );
    render(<NewsletterForm />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "reader@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Newsletter signup is not available right now.",
    );
  });
});

describe("LaunchTimer", () => {
  it("counts up from 87 days and 2 hours ago", () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + (87 * 86_400 + 2 * 3_600 + 5) * 1000);
    render(<LaunchTimer />);

    expect(screen.getByText("87 days, 2 hours, 0 minutes, 5 seconds")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText("87 days, 2 hours, 0 minutes, 6 seconds")).toBeInTheDocument();
  });
});
