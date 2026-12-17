import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateChatMessage } from "@/lib/chat-rules";
import { handleChatRequest } from "@/lib/chat.server";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_ANON_KEY", "test-publishable-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("chat message validation", () => {
  it("trims and normalizes names and bodies", () => {
    expect(validateChatMessage("  Kai   Nova ", "  Hello\nthere  ")).toEqual({
      ok: true,
      value: { name: "Kai Nova", body: "Hello\nthere" },
    });
  });

  it("rejects short names, empty messages and messages over the limit", () => {
    expect(validateChatMessage("K", "Hello").ok).toBe(false);
    expect(validateChatMessage("Kai", "   ").ok).toBe(false);
    expect(validateChatMessage("Kai", "x".repeat(301)).ok).toBe(false);
    expect(validateChatMessage("x".repeat(25), "Hello").ok).toBe(false);
  });
});

describe("chat API handler", () => {
  it("returns the latest Supabase messages oldest first", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse([
        { id: 2, name: "Nora", body: "Second", created_at: "2026-12-16T12:05:00Z" },
        { id: 1, name: "base31.org", body: "First", created_at: "2026-12-16T12:00:00Z" },
      ]),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleChatRequest(new Request("https://newbase.test/api/chat"));
    const body = (await response.json()) as { messages: unknown[] };

    expect(response.status).toBe(200);
    expect(body.messages).toEqual([
      { id: 1, name: "base31.org", body: "First", createdAt: "2026-12-16T12:00:00Z" },
      { id: 2, name: "Nora", body: "Second", createdAt: "2026-12-16T12:05:00Z" },
    ]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("https://example.supabase.co/rest/v1/newbase_games_chat?");
    expect(url).toContain("order=created_at.desc");
    expect(init.headers).toMatchObject({ apikey: "test-publishable-key" });
  });

  it("rejects an invalid message before calling Supabase", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleChatRequest(
      new Request("https://newbase.test/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "x", body: "hi" }),
      }),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("saves a valid message in Supabase and returns it", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(
          [{ id: 7, name: "Kai", body: "Hello there", created_at: "2026-12-16T12:10:00Z" }],
          201,
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleChatRequest(
      new Request("https://newbase.test/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
        body: JSON.stringify({ name: "  Kai  ", body: "Hello there" }),
      }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      ok: true,
      message: { id: 7, name: "Kai", body: "Hello there", createdAt: "2026-12-16T12:10:00Z" },
    });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ name: "Kai", body: "Hello there" });
  });

  it("reports when Supabase is not configured", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_ANON_KEY", "");

    const response = await handleChatRequest(new Request("https://newbase.test/api/chat"));

    expect(response.status).toBe(503);
  });
});
