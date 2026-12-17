// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { createScreenshotProxyHandler, isTargetReachable } from "@/lib/screenshot-proxy.server";

const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const TARGET = "https://typingtest.si/";
const PROVIDER_URL =
  "https://image.thum.io/get/width/640/crop/675/allowJPG/noanimate/https://typingtest.si/";

function jpegResponse(headers: Record<string, string> = {}) {
  return new Response(JPEG_BYTES, {
    status: 200,
    headers: { "Content-Type": "image/jpeg", ...headers },
  });
}

function screenshotRequest(target = TARGET) {
  return new Request(`https://newbase.example/api/screenshot?url=${encodeURIComponent(target)}`);
}

type FetchMock = ReturnType<
  typeof vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>
>;

function asFetch(
  impl: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
): FetchMock {
  return vi.fn(impl);
}

function handlerWith(fetchMock: FetchMock, extra: Record<string, unknown> = {}) {
  return createScreenshotProxyHandler({
    fetchImpl: fetchMock as unknown as typeof fetch,
    edgeCache: null,
    checkReachable: async () => true,
    ...extra,
  });
}

describe("screenshot proxy", () => {
  it("rejects non-public and malformed site addresses without calling upstream", async () => {
    const fetchMock = vi.fn();
    const handle = handlerWith(fetchMock);

    for (const bad of [
      "",
      "http://127.0.0.1/",
      "http://localhost:3000/",
      "http://192.168.1.4/",
      "javascript:alert(1)",
      "not a url",
    ]) {
      const response = await handle(screenshotRequest(bad));
      expect(response.status).toBe(400);
      expect(response.headers.get("cache-control")).toBe("no-store");
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches a 16:9 capture from Thum.io, caches it, and sends cache headers", async () => {
    const fetchMock = asFetch(async () => jpegResponse());
    const handle = handlerWith(fetchMock);

    const first = await handle(screenshotRequest());

    expect(first.status).toBe(200);
    expect(first.headers.get("content-type")).toBe("image/jpeg");
    expect(first.headers.get("cache-control")).toContain("max-age=604800");
    expect(first.headers.get("cache-control")).toContain("stale-while-revalidate=86400");
    expect(first.headers.get("cdn-cache-control")).toContain("max-age=2592000");
    expect(first.headers.get("x-content-type-options")).toBe("nosniff");
    expect(first.headers.get("cross-origin-resource-policy")).toBe("same-origin");
    expect((await first.arrayBuffer()).byteLength).toBe(JPEG_BYTES.byteLength);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(PROVIDER_URL);

    const second = await handle(screenshotRequest());
    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps the site path and query string when building the provider URL", async () => {
    const target = "https://example.com/demo?utm_source=base31&x=1";
    const fetchMock = asFetch(async () => jpegResponse());
    const handle = handlerWith(fetchMock);

    const response = await handle(screenshotRequest(target));

    expect(response.status).toBe(200);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `https://image.thum.io/get/width/640/crop/675/allowJPG/noanimate/${target}`,
    );
  });

  it("returns a non-cacheable 404 for dead domains before calling Thum.io", async () => {
    const fetchMock = asFetch(async (input) => {
      const url = String(input);
      if (url.startsWith("https://cloudflare-dns.com/dns-query")) {
        return new Response(JSON.stringify({ Status: 3 }), {
          status: 200,
          headers: { "Content-Type": "application/dns-json" },
        });
      }
      return jpegResponse();
    });
    const handle = createScreenshotProxyHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      edgeCache: null,
    });

    const response = await handle(screenshotRequest("https://missing.example/"));

    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://cloudflare-dns.com/dns-query?name=missing.example&type=A",
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      "https://cloudflare-dns.com/dns-query?name=missing.example&type=AAAA",
    );
  });

  it("checks reachability from DNS answers and lets DNS outages through", async () => {
    const dohResponse = (body: unknown) =>
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/dns-json" },
      });

    const missing = asFetch(async () => Promise.resolve(dohResponse({ Status: 3 })));
    expect(
      await isTargetReachable("https://missing.example/", missing as unknown as typeof fetch),
    ).toBe(false);

    const parked = asFetch(async () => Promise.resolve(dohResponse({ Status: 0 })));
    expect(
      await isTargetReachable("https://parked.example/", parked as unknown as typeof fetch),
    ).toBe(false);

    const live = asFetch(async () =>
      Promise.resolve(dohResponse({ Status: 0, Answer: [{ type: 1, data: "93.184.216.34" }] })),
    );
    expect(await isTargetReachable("https://example.com/", live as unknown as typeof fetch)).toBe(
      true,
    );

    const offline = asFetch(async () => {
      throw new Error("dns down");
    });
    expect(
      await isTargetReachable("https://example.com/", offline as unknown as typeof fetch),
    ).toBe(true);
  });

  it("rejects HTML or fake-image upstream responses and remembers the failure briefly", async () => {
    const htmlFetch = asFetch(
      async () =>
        new Response("<html>not an image</html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
    );
    const htmlHandler = handlerWith(htmlFetch);
    const htmlResponse = await htmlHandler(screenshotRequest());
    expect(htmlResponse.status).toBe(502);
    expect(htmlResponse.headers.get("cache-control")).toBe("no-store");
    expect(htmlFetch).toHaveBeenCalledTimes(1);

    const cachedFailure = await htmlHandler(screenshotRequest());
    expect(cachedFailure.status).toBe(502);
    expect(htmlFetch).toHaveBeenCalledTimes(1);

    const fakeJpegFetch = asFetch(
      async () =>
        new Response("<html>not a jpeg</html>", {
          status: 200,
          headers: { "Content-Type": "image/jpeg" },
        }),
    );
    const fakeJpegResponse = await handlerWith(fakeJpegFetch)(screenshotRequest());
    expect(fakeJpegResponse.status).toBe(502);
    expect(fakeJpegFetch).toHaveBeenCalledTimes(1);
  });

  it("turns upstream errors and network failures into clean non-cacheable errors", async () => {
    const rateLimited = handlerWith(
      asFetch(async () => new Response("slow down", { status: 429 })),
    );
    const limitedResponse = await rateLimited(screenshotRequest());
    expect(limitedResponse.status).toBe(502);
    expect(limitedResponse.headers.get("cache-control")).toBe("no-store");

    const offline = handlerWith(
      asFetch(async () => {
        throw new Error("network down");
      }),
    );
    const offlineResponse = await offline(screenshotRequest("https://example.org/"));
    expect(offlineResponse.status).toBe(502);
    expect(offlineResponse.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects screenshots larger than the size limit", async () => {
    const fetchMock = asFetch(
      async () =>
        new Response(JPEG_BYTES, {
          status: 200,
          headers: {
            "Content-Type": "image/jpeg",
            "Content-Length": String(3 * 1024 * 1024),
          },
        }),
    );
    const response = await handlerWith(fetchMock)(screenshotRequest());

    expect(response.status).toBe(502);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("deduplicates simultaneous requests for the same site", async () => {
    let release: (response: Response) => void = () => {};
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          release = resolve;
        }),
    );
    const handle = handlerWith(fetchMock);

    const first = handle(screenshotRequest());
    const second = handle(screenshotRequest());

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    release(jpegResponse());

    const [firstResponse, secondResponse] = await Promise.all([first, second]);
    expect(firstResponse.status).toBe(200);
    expect(secondResponse.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("serves an edge-cached screenshot without calling upstream and stores new ones", async () => {
    const edgeCache = {
      match: vi.fn(
        async () =>
          new Response(JPEG_BYTES, {
            status: 200,
            headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=604800" },
          }),
      ),
      put: vi.fn(async () => {}),
    };
    const fetchMock = vi.fn();
    const handle = createScreenshotProxyHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      edgeCache,
      checkReachable: async () => true,
    });

    const hit = await handle(screenshotRequest());
    expect(hit.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(edgeCache.match).toHaveBeenCalledTimes(1);

    const writableEdge = { match: vi.fn(async () => undefined), put: vi.fn(async () => {}) };
    const writableHandle = createScreenshotProxyHandler({
      fetchImpl: asFetch(async () => jpegResponse()) as unknown as typeof fetch,
      edgeCache: writableEdge,
      checkReachable: async () => true,
    });
    const fresh = await writableHandle(screenshotRequest("https://example.org/"));
    expect(fresh.status).toBe(200);
    expect(writableEdge.put).toHaveBeenCalledTimes(1);
  });
});
