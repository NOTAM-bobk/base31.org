// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { createImageProxyHandler } from "@/lib/image-proxy.server";

const PNG_BYTES = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const GOOGLE_SOURCE = "https://www.google.com/s2/favicons?domain=cargames.si&sz=64";

function pngResponse() {
  return new Response(PNG_BYTES, {
    status: 200,
    headers: { "Content-Type": "image/png" },
  });
}

function proxyRequest(source: string) {
  return new Request(`https://newbase.example/api/image?url=${encodeURIComponent(source)}`);
}

function asFetch(impl: () => Promise<Response>) {
  return vi.fn(impl) as unknown as typeof fetch;
}

describe("image proxy", () => {
  it("rejects sources outside the allowlist", async () => {
    const fetchMock = vi.fn();
    const handle = createImageProxyHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      edgeCache: null,
    });

    const response = await handle(proxyRequest("https://evil.example/secret.png"));

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches an allowed image, caches it, and sends long-lived immutable headers", async () => {
    const fetchMock = asFetch(async () => pngResponse());
    const handle = createImageProxyHandler({ fetchImpl: fetchMock, edgeCache: null });

    const first = await handle(proxyRequest(GOOGLE_SOURCE));

    expect(first.status).toBe(200);
    expect(first.headers.get("content-type")).toBe("image/png");
    expect(first.headers.get("cache-control")).toContain("max-age=31536000");
    expect(first.headers.get("cache-control")).toContain("immutable");
    expect(first.headers.get("cdn-cache-control")).toContain("immutable");
    expect(first.headers.get("x-content-type-options")).toBe("nosniff");
    expect((await first.arrayBuffer()).byteLength).toBe(PNG_BYTES.byteLength);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const second = await handle(proxyRequest(GOOGLE_SOURCE));

    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects non-image upstream responses without caching them", async () => {
    const handle = createImageProxyHandler({
      fetchImpl: asFetch(
        async () =>
          new Response("<html>not an image</html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          }),
      ),
      edgeCache: null,
    });

    const response = await handle(proxyRequest(GOOGLE_SOURCE));

    expect(response.status).toBe(415);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("returns a non-cacheable error when the upstream fails", async () => {
    const notFound = createImageProxyHandler({
      fetchImpl: asFetch(async () => new Response("missing", { status: 404 })),
      edgeCache: null,
    });
    const notFoundResponse = await notFound(proxyRequest(GOOGLE_SOURCE));
    expect(notFoundResponse.status).toBe(404);
    expect(notFoundResponse.headers.get("cache-control")).toBe("no-store");

    const failing = createImageProxyHandler({
      fetchImpl: asFetch(async () => {
        throw new Error("network down");
      }),
      edgeCache: null,
    });
    const failingResponse = await failing(proxyRequest(GOOGLE_SOURCE));
    expect(failingResponse.status).toBe(502);
    expect(failingResponse.headers.get("cache-control")).toBe("no-store");
  });

  it("serves an edge-cached copy without calling the upstream again", async () => {
    const edgeCache = {
      match: vi.fn(
        async () =>
          new Response(PNG_BYTES, {
            status: 200,
            headers: { "Content-Type": "image/png", "Cache-Control": "public, immutable" },
          }),
      ),
      put: vi.fn(async () => {}),
    };
    const fetchMock = vi.fn();
    const handle = createImageProxyHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      edgeCache,
    });

    const response = await handle(proxyRequest(GOOGLE_SOURCE));

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("immutable");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(edgeCache.match).toHaveBeenCalledTimes(1);
  });

  it("writes successful responses to the edge cache", async () => {
    const edgeCache = {
      match: vi.fn(async () => undefined),
      put: vi.fn(async () => {}),
    };
    const handle = createImageProxyHandler({
      fetchImpl: asFetch(async () => pngResponse()),
      edgeCache,
    });

    const response = await handle(proxyRequest(GOOGLE_SOURCE));

    expect(response.status).toBe(200);
    expect(edgeCache.put).toHaveBeenCalledTimes(1);
  });
});
