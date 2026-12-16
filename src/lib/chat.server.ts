import { CHAT_PAGE_SIZE, validateChatMessage, type ChatMessage } from "@/lib/chat-rules";

const TABLE = "newbase_games_chat";
const REQUEST_TIMEOUT_MS = 8000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_MESSAGES = 5;
const RATE_LIMIT_MAX_BUCKETS = 5000;

type SupabaseConfig = { url: string; key: string };
type RateBucket = { count: number; resetAt: number };

// Best-effort per-instance rate limiting. It is not shared between workers,
// but it stops a single client from flooding the chat.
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

function parseMessage(value: unknown): ChatMessage | null {
  if (!isRecord(value)) return null;
  const id = typeof value["id"] === "number" ? value["id"] : Number(value["id"]);
  const name = typeof value["name"] === "string" ? value["name"] : "";
  const body = typeof value["body"] === "string" ? value["body"] : "";
  const createdAt = typeof value["created_at"] === "string" ? value["created_at"] : "";
  if (!Number.isFinite(id) || !name || !body || !createdAt) return null;
  return { id, name, body, createdAt };
}

async function supabaseFetch(
  config: SupabaseConfig,
  path: string,
  init: RequestInit,
): Promise<Response> {
  return fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.key,
      authorization: `Bearer ${config.key}`,
      accept: "application/json",
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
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
  if (bucket.count >= RATE_LIMIT_MAX_MESSAGES) return false;
  bucket.count += 1;
  return true;
}

export async function handleChatRequest(request: Request): Promise<Response> {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const config = supabaseConfig();
  if (!config) {
    return jsonResponse({ error: "Community chat is not available right now." }, 503);
  }

  if (method === "GET") {
    try {
      const response = await supabaseFetch(
        config,
        `${TABLE}?select=id,name,body,created_at&order=created_at.desc&limit=${CHAT_PAGE_SIZE}`,
        { method: "GET", cache: "no-store" },
      );
      if (!response.ok) {
        return jsonResponse({ error: "Could not load the chat right now." }, 502);
      }
      const rows: unknown = await response.json().catch(() => null);
      const messages = (Array.isArray(rows) ? rows : [])
        .map(parseMessage)
        .filter((message): message is ChatMessage => message !== null)
        .reverse();
      return jsonResponse({ messages });
    } catch {
      return jsonResponse({ error: "Could not load the chat right now." }, 502);
    }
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

  const validation = validateChatMessage(
    typeof payload["name"] === "string" ? payload["name"] : "",
    typeof payload["body"] === "string" ? payload["body"] : "",
  );
  if (!validation.ok) return jsonResponse({ error: validation.error }, 400);

  const key = await clientKey(request);
  if (!takeRateLimit(key)) {
    return jsonResponse(
      { error: "You are sending messages too fast. Wait a minute and try again." },
      429,
    );
  }

  try {
    const response = await supabaseFetch(config, TABLE, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        prefer: "return=representation",
      },
      body: JSON.stringify(validation.value),
    });
    if (!response.ok) {
      return jsonResponse({ error: "Could not send your message right now." }, 502);
    }
    const rows: unknown = await response.json().catch(() => null);
    const message = Array.isArray(rows) ? parseMessage(rows[0]) : null;
    if (!message) {
      return jsonResponse({ error: "Could not send your message right now." }, 502);
    }
    return jsonResponse({ ok: true, message }, 201);
  } catch {
    return jsonResponse({ error: "Could not send your message right now." }, 502);
  }
}
