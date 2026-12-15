const MAX_IMAGE_BYTES = 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 8_000;
const MAX_MEMORY_ENTRIES = 256;
const MAX_MEMORY_BYTES = 8 * 1024 * 1024;

// Long-lived, immutable browser/CDN caching: repeat visits reuse the saved copy
// without asking the origin server or the upstream image host again.
const SUCCESS_CACHE_CONTROL =
  "public, max-age=31536000, s-maxage=31536000, immutable, stale-while-revalidate=86400";
const CDN_CACHE_CONTROL = "public, max-age=31536000, immutable";

const ALLOWED_CONTENT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/avif",
]);

type CachedImage = { body: ArrayBuffer; contentType: string };

export type EdgeImageCache = {
  match: (request: Request) => Promise<Response | undefined>;
  put: (request: Request, response: Response) => Promise<void>;
};

export type ImageProxyDeps = {
  fetchImpl?: typeof fetch;
  /** Pass `null` to disable the platform edge cache (used by tests). */
  edgeCache?: EdgeImageCache | null;
};

function validateSourceUrl(raw: string | null): URL | null {
  if (!raw) return null;
  let source: URL;
  try {
    source = new URL(raw);
  } catch {
    return null;
  }
  if (source.protocol !== "https:") return null;
  if (source.username || source.password) return null;

  const host = source.hostname.toLowerCase();
  if (host === "www.google.com" && source.pathname === "/s2/favicons") return source;
  if (host === "icons.duckduckgo.com" && source.pathname.startsWith("/ip3/")) return source;
  if (host === "api.dicebear.com" && source.pathname.startsWith("/10.x/lorelei/")) return source;
  return null;
}

function normalizeContentType(value: string | null): string | null {
  if (!value) return null;
  const type = value.split(";")[0]?.trim().toLowerCase() ?? "";
  return ALLOWED_CONTENT_TYPES.has(type) ? type : null;
}

function detectEdgeCache(): EdgeImageCache | undefined {
  const store = (globalThis as { caches?: { default?: Partial<EdgeImageCache> } }).caches;
  const edge = store?.default;
  if (edge && typeof edge.match === "function" && typeof edge.put === "function") {
    return edge as EdgeImageCache;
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

function imageResponse(body: ArrayBuffer, contentType: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": SUCCESS_CACHE_CONTROL,
      "CDN-Cache-Control": CDN_CACHE_CONTROL,
      "Vercel-CDN-Cache-Control": CDN_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}

async function fetchUpstream(
  sourceUrl: string,
  fetchImpl: typeof fetch,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetchImpl(sourceUrl, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "image/avif,image/webp,image/png,image/svg+xml,image/*,*/*;q=0.8",
        "User-Agent": "NewbaseImageProxy/1.0",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export function createImageProxyHandler(deps: ImageProxyDeps = {}) {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const edgeCache = deps.edgeCache === undefined ? detectEdgeCache() : (deps.edgeCache ?? undefined);

  const memory = new Map<string, CachedImage>();
  let memoryBytes = 0;

  const readMemory = (key: string): CachedImage | undefined => {
    const hit = memory.get(key);
    if (!hit) return undefined;
    // Refresh recency for LRU eviction.
    memory.delete(key);
    memory.set(key, hit);
    return hit;
  };

  const writeMemory = (key: string, entry: CachedImage) => {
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

  return async function handleImageProxyRequest(request: Request): Promise<Response> {
    let requestUrl: URL;
    try {
      requestUrl = new URL(request.url);
    } catch {
      return errorResponse(400, "Invalid request URL");
    }

    const source = validateSourceUrl(requestUrl.searchParams.get("url"));
    if (!source) return errorResponse(400, "Invalid image source");

    const memoryHit = readMemory(source.href);
    if (memoryHit) return imageResponse(memoryHit.body, memoryHit.contentType);

    const cacheKeyUrl = new URL("/api/image", requestUrl.origin);
    cacheKeyUrl.searchParams.set("url", source.href);
    const edgeKey = new Request(cacheKeyUrl.toString(), { method: "GET" });

    if (edgeCache) {
      try {
        const cached = await edgeCache.match(edgeKey);
        if (cached) return cached;
      } catch {
        // Edge cache is an optimization only; fall through to the origin fetch.
      }
    }

    let upstream: Response;
    try {
      upstream = await fetchUpstream(source.href, fetchImpl);
    } catch {
      return errorResponse(502, "Image fetch failed");
    }

    if (!upstream.ok) return errorResponse(404, "Image not found");

    const contentType = normalizeContentType(upstream.headers.get("content-type"));
    if (!contentType) return errorResponse(415, "Unsupported image type");

    const declaredLength = Number(upstream.headers.get("content-length") ?? "");
    if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES) {
      return errorResponse(413, "Image too large");
    }

    let body: ArrayBuffer;
    try {
      body = await upstream.arrayBuffer();
    } catch {
      return errorResponse(502, "Image read failed");
    }

    if (body.byteLength === 0) return errorResponse(502, "Empty image");
    if (body.byteLength > MAX_IMAGE_BYTES) return errorResponse(413, "Image too large");

    writeMemory(source.href, { body, contentType });
    const response = imageResponse(body, contentType);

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

export const handleImageProxyRequest = createImageProxyHandler();
