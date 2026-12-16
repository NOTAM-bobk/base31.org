import { validateNewsletterEmail } from "@/lib/newsletter-rules";

const TABLE = "newbase_newsletter_subscribers";
const REQUEST_TIMEOUT_MS = 8000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_BUCKETS = 5000;

type SupabaseConfig = { url: string; key: string };
type RateBucket = { count: number; resetAt: number };

// Best-effort per-instance rate limiting. It is not shared between workers,
// but it stops a single client from flooding the signup endpoint.
const rateBuckets = new Map<string, RateBucket>();

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function supabaseConfig(): SupabaseConfig | null {
  const url = process.env["SUPABASE_URL"]?.trim().replace(/\/+$/, "");
  const key = (process.env["SUPABASE_ANON_KEY"] ?? process.env["SUPABASE_PUBLISHABLE_KEY"])?.trim();
  if (!url || !key) return null;
  return { url, key };
}

async function clientKey(request: Request): Promise<string> {
  const headers = request.headers;
  const ip =
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function takeRateLimit(key: string, now = Date.now()): boolean {
  if (rateBuckets.size >= RATE_LIMIT_MAX_BUCKETS) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
    }
    if (rateBuckets.size >= RATE_LIMIT_MAX_BUCKETS) rateBuckets.clear();
  }

  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) return false;
  bucket.count += 1;
  return true;
}

export async function handleNewsletterRequest(request: Request): Promise<Response> {
  if (request.method.toUpperCase() !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const config = supabaseConfig();
  if (!config) {
    return jsonResponse({ error: "Newsletter signup is not available right now." }, 503);
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return jsonResponse({ error: "Cross-site requests are not allowed." }, 403);
  }

  let payload: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = await request.json();
    if (isRecord(parsed)) payload = parsed;
  } catch {
    payload = null;
  }
  if (!payload) return jsonResponse({ error: "Invalid request." }, 400);

  const validation = validateNewsletterEmail(
    typeof payload["email"] === "string" ? payload["email"] : "",
  );
  if (!validation.ok) return jsonResponse({ error: validation.error }, 400);

  const key = await clientKey(request);
  if (!takeRateLimit(key)) {
    return jsonResponse({ error: "Too many attempts. Wait a minute and try again." }, 429);
  }

  try {
    const response = await fetch(`${config.url}/rest/v1/${TABLE}`, {
      method: "POST",
      headers: {
        apikey: config.key,
        authorization: `Bearer ${config.key}`,
        "content-type": "application/json",
        prefer: "return=minimal",
      },
      body: JSON.stringify(validation.value),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status === 409) {
      return jsonResponse({ ok: true, alreadySubscribed: true });
    }
    if (!response.ok) {
      return jsonResponse({ error: "Could not save your email right now." }, 502);
    }
    return jsonResponse({ ok: true, alreadySubscribed: false }, 201);
  } catch {
    return jsonResponse({ error: "Could not save your email right now." }, 502);
  }
}
