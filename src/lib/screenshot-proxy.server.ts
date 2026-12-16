import { normalizeSubmissionUrl } from "@/lib/site-url";

const PROVIDER_BASE = "https://image.thum.io/get";
// Thum.io captures at 1200px wide and crops from the top. A 675px crop resizes
// to an exact 16:9 image at 960px wide, which matches the site card cover.
const PROVIDER_OPTIONS = "width/960/crop/675/allowJPG/noanimate";
const DOH_ENDPOINT = "https://cloudflare-dns.com/dns-query";

const MAX_TARGET_URL_LENGTH = 2048;
const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 12_000;
const DNS_TIMEOUT_MS = 3_000;
const FAILURE_TTL_MS = 5 * 60_000;
const MAX_MEMORY_ENTRIES = 128;
const MAX_MEMORY_BYTES = 24 * 1024 * 1024;
const MAX_FAILURE_ENTRIES = 256;

// Screenshots change over time, so they cache for a week in browsers and a
// month on the CDN while still refreshing in the background.
const SUCCESS_CACHE_CONTROL =
  "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400";
const CDN_CACHE_CONTROL = "public, max-age=2592000";

type ScreenshotContentType = "image/jpeg" | "image/png" | "image/webp";
type CachedScreenshot = { body: ArrayBuffer; contentType: ScreenshotContentType };
type Failure = { status: number; message: string; expiresAt: number };
type LoadResult =
  { ok: true; image: CachedScreenshot } | { ok: false; status: number; message: string };

export type EdgeScreenshotCache = {
  match: (request: Request) => Promise<Response | undefined>;
  put: (request: Request, response: Response) => Promise<void>;
};

export type ScreenshotProxyDeps = {
  fetchImpl?: typeof fetch;
  /** Pass `null` to disable the platform edge cache (used by tests). */
  edgeCache?: EdgeScreenshotCache | null;
  /** Override the DNS reachability precheck (used by tests). */
  checkReachable?: (targetUrl: string, fetchImpl: typeof fetch) => Promise<boolean>;
};

type DohResponse = {
  Status?: number;
  Answer?: { type?: number; data?: string }[];
};

function normalizeTarget(raw: string | null): string | null {
  if (!raw || raw.length > MAX_TARGET_URL_LENGTH) return null;
  const normalized = normalizeSubmissionUrl(raw);
  return normalized.ok ? normalized.url : null;
}

function providerUrl(targetUrl: string): string {
  return `${PROVIDER_BASE}/${PROVIDER_OPTIONS}/${targetUrl}`;
}

function normalizeContentType(value: string | null): ScreenshotContentType | null {
  const type = value?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (type === "image/jpeg" || type === "image/jpg") return "image/jpeg";
  if (type === "image/png") return "image/png";
  if (type === "image/webp") return "image/webp";
  return null;
}

function hasScreenshotSignature(bytes: Uint8Array, contentType: ScreenshotContentType): boolean {
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function detectEdgeCache(): EdgeScreenshotCache | undefined {
  const store = (globalThis as { caches?: { default?: Partial<EdgeScreenshotCache> } }).caches;
  const edge = store?.default;
  if (edge && typeof edge.match === "function" && typeof edge.put === "function") {
    return edge as EdgeScreenshotCache;
  }
  return undefined;
}

function errorResponse(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function screenshotResponse(body: ArrayBuffer, contentType: ScreenshotContentType): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": SUCCESS_CACHE_CONTROL,
      "CDN-Cache-Control": CDN_CACHE_CONTROL,
      "Vercel-CDN-Cache-Control": CDN_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}

async function queryDoh(
  host: string,
  type: "A" | "AAAA",
  fetchImpl: typeof fetch,
): Promise<DohResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DNS_TIMEOUT_MS);
  try {
    const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(host)}&type=${type}`;
    const response = await fetchImpl(url, {
      headers: { Accept: "application/dns-json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return null;
    return payload as DohResponse;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Skip dead domains before asking the screenshot provider. Without this, the
 * provider captures Chromium's "This site can't be reached" page. Domains with
 * no A or AAAA records are dead; other DNS failures let the provider try, so a
 * short DNS outage does not break every screenshot.
 */
export async function isTargetReachable(
  targetUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  let host: string;
  try {
    host = new URL(targetUrl).hostname.replace(/\.$/, "");
  } catch {
    return false;
  }
  if (!host || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return true;

  const [ipv4, ipv6] = await Promise.all([
    queryDoh(host, "A", fetchImpl),
    queryDoh(host, "AAAA", fetchImpl),
  ]);
  const responses = [ipv4, ipv6].filter((reply): reply is DohResponse => reply !== null);
  if (responses.length === 0) return true;

  const answers = responses.flatMap((reply) => reply.Answer ?? []);
  if (answers.some((answer) => answer.type === 1 || answer.type === 28)) return true;
  if (responses.some((reply) => reply.Status === 3)) return false;

  // NOERROR with no A or AAAA records is a parked domain with no web address.
  const bothAnsweredWithoutAddresses =
    responses.length === 2 && responses.every((reply) => reply.Status === 0);
  return !bothAnsweredWithoutAddresses;
}

async function fetchScreenshotUpstream(url: string, fetchImpl: typeof fetch): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetchImpl(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "image/jpeg,image/png,image/webp;q=0.9,*/*;q=0.1",
        "User-Agent": "NewbaseScreenshotProxy/1.0",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export function createScreenshotProxyHandler(deps: ScreenshotProxyDeps = {}) {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const edgeCache =
    deps.edgeCache === undefined ? detectEdgeCache() : (deps.edgeCache ?? undefined);
  const checkReachable = deps.checkReachable ?? isTargetReachable;

  const memory = new Map<string, CachedScreenshot>();
  let memoryBytes = 0;
  const failures = new Map<string, Failure>();
  const inFlight = new Map<string, Promise<LoadResult>>();

  const readMemory = (key: string): CachedScreenshot | undefined => {
    const hit = memory.get(key);
    if (!hit) return undefined;
    memory.delete(key);
    memory.set(key, hit);
    return hit;
  };

  const writeMemory = (key: string, entry: CachedScreenshot) => {
    const existing = memory.get(key);
    if (existing) {
      memory.delete(key);
      memoryBytes -= existing.body.byteLength;
    }
    memory.set(key, entry);
    memoryBytes += entry.body.byteLength;

    for (const [oldestKey, oldest] of memory) {
      if (memory.size <= MAX_MEMORY_ENTRIES && memoryBytes <= MAX_MEMORY_BYTES) break;
      if (oldestKey === key) break;
      memory.delete(oldestKey);
      memoryBytes -= oldest.body.byteLength;
    }
  };

  const readFailure = (key: string): Failure | undefined => {
    const hit = failures.get(key);
    if (!hit) return undefined;
    if (hit.expiresAt <= Date.now()) {
      failures.delete(key);
      return undefined;
    }
    return hit;
  };

  const writeFailure = (key: string, status: number, message: string) => {
    failures.delete(key);
    failures.set(key, { status, message, expiresAt: Date.now() + FAILURE_TTL_MS });
    while (failures.size > MAX_FAILURE_ENTRIES) {
      const oldestKey = failures.keys().next().value;
      if (oldestKey === undefined) break;
      failures.delete(oldestKey);
    }
  };

  const loadScreenshot = async (targetUrl: string): Promise<LoadResult> => {
    const fail = (status: number, message: string): LoadResult => {
      writeFailure(targetUrl, status, message);
      return { ok: false, status, message };
    };

    let reachable = true;
    try {
      reachable = await checkReachable(targetUrl, fetchImpl);
    } catch {
      reachable = true;
    }
    if (!reachable) return fail(404, "Site is not reachable");

    let upstream: Response;
    try {
      upstream = await fetchScreenshotUpstream(providerUrl(targetUrl), fetchImpl);
    } catch {
      return fail(502, "Screenshot fetch failed");
    }
    if (!upstream.ok) return fail(502, "Screenshot unavailable");

    const contentType = normalizeContentType(upstream.headers.get("content-type"));
    if (!contentType) return fail(502, "Screenshot unavailable");

    const declaredLength = Number(upstream.headers.get("content-length") ?? "");
    if (Number.isFinite(declaredLength) && declaredLength > MAX_SCREENSHOT_BYTES) {
      return fail(502, "Screenshot too large");
    }

    let body: ArrayBuffer;
    try {
      body = await upstream.arrayBuffer();
    } catch {
      return fail(502, "Screenshot read failed");
    }

    if (body.byteLength === 0 || body.byteLength > MAX_SCREENSHOT_BYTES) {
      return fail(502, "Screenshot unavailable");
    }
    if (!hasScreenshotSignature(new Uint8Array(body), contentType)) {
      return fail(502, "Screenshot unavailable");
    }

    const image: CachedScreenshot = { body, contentType };
    writeMemory(targetUrl, image);
    return { ok: true, image };
  };

  return async function handleScreenshotProxyRequest(request: Request): Promise<Response> {
    let requestUrl: URL;
    try {
      requestUrl = new URL(request.url);
    } catch {
      return errorResponse(400, "Invalid request URL");
    }

    const targetUrl = normalizeTarget(requestUrl.searchParams.get("url"));
    if (!targetUrl) return errorResponse(400, "Invalid site address");

    const cachedFailure = readFailure(targetUrl);
    if (cachedFailure) return errorResponse(cachedFailure.status, cachedFailure.message);

    const memoryHit = readMemory(targetUrl);
    if (memoryHit) return screenshotResponse(memoryHit.body, memoryHit.contentType);

    const cacheKeyUrl = new URL("/api/screenshot", requestUrl.origin);
    cacheKeyUrl.searchParams.set("url", targetUrl);
    const edgeKey = new Request(cacheKeyUrl.toString(), { method: "GET" });

    if (edgeCache) {
      try {
        const cached = await edgeCache.match(edgeKey);
        if (cached) return cached;
      } catch {
        // Edge cache is an optimization only; fall through to the upstream fetch.
      }
    }

    let pending = inFlight.get(targetUrl);
    if (!pending) {
      pending = loadScreenshot(targetUrl);
      inFlight.set(targetUrl, pending);
      void pending.then(
        () => inFlight.delete(targetUrl),
        () => inFlight.delete(targetUrl),
      );
    }

    const result = await pending;
    if (!result.ok) return errorResponse(result.status, result.message);

    const response = screenshotResponse(result.image.body, result.image.contentType);
    if (edgeCache) {
      try {
        await edgeCache.put(edgeKey, response.clone());
      } catch {
        // Ignore cache write failures, for example on hosts without a writable cache.
      }
    }
    return response;
  };
}

export const handleScreenshotProxyRequest = createScreenshotProxyHandler();
