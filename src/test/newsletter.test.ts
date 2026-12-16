import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateNewsletterEmail } from "@/lib/newsletter-rules";
import { handleNewsletterRequest } from "@/lib/newsletter.server";

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_ANON_KEY", "test-publishable-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("newsletter email validation", () => {
  it("trims and lowercases valid emails", () => {
    expect(validateNewsletterEmail("  Reader@Example.COM ")).toEqual({
      ok: true,
      value: { email: "reader@example.com" },
    });
  });

  it("rejects empty, malformed and overly long emails", () => {
    expect(validateNewsletterEmail("").ok).toBe(false);
    expect(validateNewsletterEmail("reader@").ok).toBe(false);
    expect(validateNewsletterEmail("reader@example").ok).toBe(false);
    expect(validateNewsletterEmail(`${"a".repeat(250)}@example.com`).ok).toBe(false);
  });
});

describe("newsletter API handler", () => {
  it("rejects non-POST requests", async () => {
    const response = await handleNewsletterRequest(
      new Request("https://newbase.test/api/newsletter"),
    );

    expect(response.status).toBe(405);
  });

  it("rejects an invalid email before calling Supabase", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleNewsletterRequest(
      new Request("https://newbase.test/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "nope" }),
      }),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("saves a valid email in Supabase", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleNewsletterRequest(
      new Request("https://newbase.test/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.10" },
        body: JSON.stringify({ email: " Reader@Example.com " }),
      }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, alreadySubscribed: false });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://example.supabase.co/rest/v1/newbase_newsletter_subscribers");
    expect(init.headers).toMatchObject({
      apikey: "test-publishable-key",
      prefer: "return=minimal",
    });
    expect(JSON.parse(String(init.body))).toEqual({ email: "reader@example.com" });
  });

  it("treats a duplicate email as already subscribed", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response(null, { status: 409 })));

    const response = await handleNewsletterRequest(
      new Request("https://newbase.test/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.11" },
        body: JSON.stringify({ email: "reader@example.com" }),
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, alreadySubscribed: true });
  });

  it("reports when Supabase is not configured", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_ANON_KEY", "");

    const response = await handleNewsletterRequest(
      new Request("https://newbase.test/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "reader@example.com" }),
      }),
    );

    expect(response.status).toBe(503);
  });
});
