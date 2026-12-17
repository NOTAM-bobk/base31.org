// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isPublicIp, resolveHostAddresses } from "@/lib/public-host.server";
import {
  buildHeuristicPrefill,
  createPrefillHandler,
  parsePageMetadata,
} from "@/lib/site-prefill.server";
import {
  TAGS_MAX,
  TAGS_MIN,
  TAG_MAX_LENGTH,
  TAG_MIN_LENGTH,
  validateTags,
} from "@/lib/submission-fields";
import {
  SITE_DESCRIPTION_MAX,
  SITE_DESCRIPTION_MIN,
  SITE_NAME_MAX,
  validateSiteDescription,
} from "@/lib/site-url";

const PAGE_URL = "https://dustbot.example/";
const GAME_HTML = `<!doctype html>
<html lang="en">
<head>
  <title>Dust Bot — Play Free Online</title>
  <meta name="description" content="Vacuum up dust bunnies in this free browser game with 30 daily puzzles. No account needed.">
  <meta property="og:title" content="Dust Bot">
  <meta property="og:site_name" content="Dust Bot">
  <meta name="keywords" content="browser game, daily puzzle, free">
  <meta name="author" content="Maya Chen">
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Dust Bot","applicationCategory":"GameApplication","offers":{"@type":"Offer","price":"0"}}</script>
</head>
<body>
  <nav>Home Pricing Login</nav>
  <h1>Dust Bot</h1>
  <p>Play a free daily puzzle game in your browser.</p>
</body>
</html>`;

const AI_JSON =
  '{"name":"Dust Bot","description":"Dust Bot is a free daily browser puzzle game where you vacuum up dust bunnies in short rounds.","categories":["games","quizzes"],"tags":["puzzle","daily","browser-game"],"pricing":"free","maker":"Maya Chen"}';

function htmlResponse(body = GAME_HTML, status = 200, headers: Record<string, string> = {}) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", ...headers },
  });
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function groqResponse(content: string) {
  return jsonResponse({ choices: [{ message: { content } }] });
}

function prefillRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://base31.org/api/prefill", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "sec-fetch-site": "same-origin",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

type FetchMock = ReturnType<
  typeof vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>
>;

const publicResolver = async () => ["93.184.216.34"];

function asFetch(
  impl: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
): FetchMock {
  return vi.fn(impl);
}

let savedGroqKey: string | undefined;
let savedGroqModel: string | undefined;

beforeEach(() => {
  savedGroqKey = process.env["GROQ_API_KEY"];
  savedGroqModel = process.env["GROQ_MODEL"];
  delete process.env["GROQ_API_KEY"];
  delete process.env["GROQ_MODEL"];
});

afterEach(() => {
  if (savedGroqKey === undefined) delete process.env["GROQ_API_KEY"];
  else process.env["GROQ_API_KEY"] = savedGroqKey;
  if (savedGroqModel === undefined) delete process.env["GROQ_MODEL"];
  else process.env["GROQ_MODEL"] = savedGroqModel;
  vi.restoreAllMocks();
});

describe("page metadata parsing", () => {
  it("reads title, meta tags, Open Graph, JSON-LD and headings", () => {
    const meta = parsePageMetadata(GAME_HTML, PAGE_URL);

    expect(meta.title).toBe("Dust Bot — Play Free Online");
    expect(meta.description).toContain("Vacuum up dust bunnies");
    expect(meta.ogTitle).toBe("Dust Bot");
    expect(meta.siteName).toBe("Dust Bot");
    expect(meta.keywords).toEqual(["browser game", "daily puzzle", "free"]);
    expect(meta.author).toBe("Maya Chen");
    expect(meta.jsonLdName).toBe("Dust Bot");
    expect(meta.jsonLdCategory).toBe("Game Application");
    expect(meta.jsonLdPrice).toBe(0);
    expect(meta.headings).toEqual(["Dust Bot"]);
    expect(meta.host).toBe("dustbot.example");
    expect(meta.htmlLang).toBe("en");
  });

  it("decodes HTML entities in titles and descriptions", () => {
    const html = `<title>Puzzles &amp; Riddles &#8212; Daily</title>
      <meta name="description" content="Solve &quot;one&quot; riddle each day &amp; share it.">`;
    const meta = parsePageMetadata(html, "https://riddles.example/");

    expect(meta.title).toBe("Puzzles & Riddles — Daily");
    expect(meta.description).toBe('Solve "one" riddle each day & share it.');
  });
});

describe("metadata prefill rules", () => {
  it("builds a valid suggestion from a game page", () => {
    const fields = buildHeuristicPrefill(parsePageMetadata(GAME_HTML, PAGE_URL));

    expect(fields.name).toBe("Dust Bot");
    expect(fields.name.length).toBeLessThanOrEqual(SITE_NAME_MAX);
    expect(fields.description.length).toBeGreaterThanOrEqual(SITE_DESCRIPTION_MIN);
    expect(fields.description.length).toBeLessThanOrEqual(SITE_DESCRIPTION_MAX);
    expect(fields.description).toContain("Vacuum up dust bunnies");
    expect(fields.categories[0]).toBe("games");
    expect(fields.categories.length).toBeLessThanOrEqual(3);
    expect(fields.tags.length).toBeGreaterThanOrEqual(TAGS_MIN);
    expect(fields.tags.length).toBeLessThanOrEqual(TAGS_MAX);
    expect(validateTags(fields.tags)).toBeNull();
    for (const tag of fields.tags) {
      expect(tag.length).toBeGreaterThanOrEqual(TAG_MIN_LENGTH);
      expect(tag.length).toBeLessThanOrEqual(TAG_MAX_LENGTH);
    }
    expect(fields.pricing).toBe("free");
    expect(fields.maker).toBe("Maya Chen");
    expect(fields.language).toBe("English");
  });

  it("keeps names and descriptions inside the form limits for terse pages", () => {
    const meta = parsePageMetadata(
      `<title>Home | Super Duper Long Named Calculator Tool For Freelancers And Teams</title>
       <meta name="description" content="Fast.">`,
      "https://freelance-calculator.example/",
    );
    const fields = buildHeuristicPrefill(meta);

    expect(fields.name.length).toBeGreaterThanOrEqual(2);
    expect(fields.name.length).toBeLessThanOrEqual(SITE_NAME_MAX);
    expect(fields.name).not.toMatch(/^home$/i);
    expect(fields.description.length).toBeGreaterThanOrEqual(SITE_DESCRIPTION_MIN);
    expect(fields.description.length).toBeLessThanOrEqual(SITE_DESCRIPTION_MAX);
    expect(fields.categories).toContain("productivity");
    expect(validateTags(fields.tags)).toBeNull();
  });

  it("falls back to a host-based name and description when a page has no metadata", () => {
    const meta = parsePageMetadata(
      "<html><body><p>Hello</p></body></html>",
      "https://my-neat-tool.example/",
    );
    const fields = buildHeuristicPrefill(meta);

    expect(fields.name).toBe("My Neat Tool");
    expect(fields.description.length).toBeGreaterThanOrEqual(SITE_DESCRIPTION_MIN);
    expect(fields.description.length).toBeLessThanOrEqual(SITE_DESCRIPTION_MAX);
    expect(validateSiteDescription(fields.description)).toBeNull();
    expect(fields.categories).toEqual(["reference"]);
    expect(validateTags(fields.tags)).toBeNull();
  });

  it("replaces filler metadata descriptions with quality fallback copy", () => {
    const meta = parsePageMetadata(
      `<html lang="fr"><head><title>Cool Site</title>
       <meta name="description" content="A cool free site for cool free things."></head></html>`,
      "https://cool-site.example/",
    );
    const fields = buildHeuristicPrefill(meta);

    expect(fields.description).not.toBe("A cool free site for cool free things.");
    expect(validateSiteDescription(fields.description)).toBeNull();
    expect(fields.language).toBe("French");
  });

  it("uses the first body sentences when a page has no description meta tag", () => {
    const meta = parsePageMetadata(
      `<html><head><title>Example Domain</title></head>
       <body><h1>Example Domain</h1>
       <p>This domain is for use in illustrative examples in documents. You may use this domain in literature without prior coordination or asking for permission.</p>
       <p>More information about this page.</p></body></html>`,
      "https://example.com/",
    );
    const fields = buildHeuristicPrefill(meta);

    expect(fields.name).toBe("Example Domain");
    expect(fields.description).toContain("This domain is for use in illustrative examples");
    expect(fields.description.length).toBeLessThanOrEqual(SITE_DESCRIPTION_MAX);
  });

  it("detects freemium and paid pricing signals", () => {
    const freemium = buildHeuristicPrefill(
      parsePageMetadata(
        `<title>Pro Planner</title><meta name="description" content="Plan your week with a free plan and upgrade to Pro for team sharing and unlimited projects.">`,
        "https://proplanner.example/",
      ),
    );
    expect(freemium.pricing).toBe("freemium");

    const paid = buildHeuristicPrefill(
      parsePageMetadata(
        `<title>Pattern Shop</title><meta name="description" content="Buy now and download printable sewing patterns for every season and skill level.">`,
        "https://patternshop.example/",
      ),
    );
    expect(paid.pricing).toBe("paid");
  });
});

describe("public address guard", () => {
  it("accepts public addresses and rejects private, loopback and reserved ranges", () => {
    for (const address of [
      "93.184.216.34",
      "8.8.8.8",
      "2606:2800:220:1:248:1893:25c8:1946",
      "[2001:4860:4860::8888]",
    ]) {
      expect(isPublicIp(address)).toBe(true);
    }
    for (const address of [
      "127.0.0.1",
      "10.1.2.3",
      "172.16.0.1",
      "192.168.1.10",
      "169.254.1.1",
      "100.64.0.1",
      "0.0.0.0",
      "::1",
      "::",
      "::ffff:127.0.0.1",
      "64:ff9b::7f00:1",
      "fc00::1",
      "fd12::1",
      "fe80::1",
      "ff02::1",
      "not-an-ip",
    ]) {
      expect(isPublicIp(address)).toBe(false);
    }
  });

  it("resolves A and AAAA answers through DNS over HTTPS", async () => {
    const dohFetch = asFetch(async (input) => {
      const url = String(input);
      if (url.endsWith("type=A")) {
        return jsonResponse({ Status: 0, Answer: [{ type: 1, data: "93.184.216.34" }] });
      }
      return jsonResponse({
        Status: 0,
        Answer: [{ type: 28, data: "2606:2800:220:1:248:1893:25c8:1946" }],
      });
    });
    const fetchImpl = dohFetch as unknown as typeof fetch;

    await expect(resolveHostAddresses("example.com", fetchImpl)).resolves.toEqual([
      "93.184.216.34",
      "2606:2800:220:1:248:1893:25c8:1946",
    ]);
    await expect(resolveHostAddresses("127.0.0.1", fetchImpl)).resolves.toEqual(["127.0.0.1"]);

    const broken = asFetch(async () => {
      throw new Error("dns down");
    });
    await expect(
      resolveHostAddresses("example.com", broken as unknown as typeof fetch),
    ).resolves.toBeNull();
  });
});

describe("prefill API handler", () => {
  it("prefills from page metadata without an AI key", async () => {
    const fetchMock = asFetch(async () => htmlResponse());
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      source: "metadata",
      fields: {
        name: "Dust Bot",
        categories: ["games"],
        pricing: "free",
        maker: "Maya Chen",
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(PAGE_URL);
    expect(init.redirect).toBe("manual");
  });

  it("rejects private addresses, bad bodies, wrong methods and cross-site calls", async () => {
    const fetchMock = asFetch(async () => htmlResponse());
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const privateAddress = await handle(prefillRequest({ url: "http://127.0.0.1:3000" }));
    expect(privateAddress.status).toBe(400);
    await expect(privateAddress.json()).resolves.toMatchObject({ ok: false });

    const badBody = await handle(
      new Request("https://base31.org/api/prefill", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "not-json",
      }),
    );
    expect(badBody.status).toBe(400);

    const wrongMethod = await handle(new Request("https://base31.org/api/prefill"));
    expect(wrongMethod.status).toBe(405);

    const crossSite = await handle(
      prefillRequest({ url: PAGE_URL }, { "sec-fetch-site": "cross-site" }),
    );
    expect(crossSite.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("follows public redirects and reads the final page", async () => {
    const fetchMock = asFetch(async (input) =>
      String(input) === PAGE_URL
        ? new Response(null, { status: 302, headers: { location: "https://dustbot.example/play" } })
        : htmlResponse(),
    );
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      fields: { name: "Dust Bot" },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toBe("https://dustbot.example/play");
  });

  it("returns a clear error when the site cannot be reached", async () => {
    const fetchMock = asFetch(async () => {
      throw new Error("timeout");
    });
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      error: "Could not reach that site. Check the address or fill the details by hand.",
    });
  });

  it("uses Groq when a key is set and merges its valid fields", async () => {
    process.env["GROQ_API_KEY"] = "test-key";
    process.env["GROQ_MODEL"] = "test-model";
    const fetchMock = asFetch(async (input) =>
      String(input).startsWith("https://api.groq.com/")
        ? groqResponse("```json\n" + AI_JSON + "\n```")
        : htmlResponse(),
    );
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      source: "ai",
      fields: {
        name: "Dust Bot",
        description:
          "Dust Bot is a free daily browser puzzle game where you vacuum up dust bunnies in short rounds.",
        categories: ["games", "quizzes"],
        tags: ["puzzle", "daily", "browser-game"],
        pricing: "free",
        maker: "Maya Chen",
        language: "English",
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [groqUrl, groqInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(groqUrl).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(groqInit.method).toBe("POST");
    const body = JSON.parse(String(groqInit.body)) as {
      model: string;
      messages: { role: string; content: string }[];
    };
    expect(body.model).toBe("test-model");
    expect(body.messages[1]?.content).toContain("Dust Bot");
  });

  it("returns metadata-only autopilot fields without calling Groq", async () => {
    process.env["GROQ_API_KEY"] = "test-key";
    process.env["GROQ_MODEL"] = "test-model";
    const fetchMock = asFetch(async (input) => {
      if (String(input).startsWith("https://api.groq.com/")) {
        throw new Error("Groq must not be called for metadata-only autopilot");
      }
      return htmlResponse();
    });
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL, metadataOnly: true }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      source: "metadata",
      fields: {
        name: "Dust Bot",
        categories: ["games"],
        pricing: "free",
        maker: "Maya Chen",
        language: "English",
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to metadata rules when the AI request fails", async () => {
    process.env["GROQ_API_KEY"] = "test-key";
    process.env["GROQ_MODEL"] = "test-model";
    const fetchMock = asFetch(async (input) =>
      String(input).startsWith("https://api.groq.com/")
        ? jsonResponse({ error: "down" }, 500)
        : htmlResponse(),
    );
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      source: "metadata",
      fields: { name: "Dust Bot", categories: ["games"] },
    });
  });

  it("drops AI values that break the form rules", async () => {
    process.env["GROQ_API_KEY"] = "test-key";
    process.env["GROQ_MODEL"] = "test-model";
    const fetchMock = asFetch(async (input) =>
      String(input).startsWith("https://api.groq.com/")
        ? groqResponse(
            JSON.stringify({
              name: "x",
              description: "Too short",
              categories: ["not-a-category"],
              tags: ["x"],
              pricing: "expensive",
              maker: "a",
            }),
          )
        : htmlResponse(),
    );
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));
    const payload = (await response.json()) as {
      ok: true;
      source: string;
      fields: { name: string; categories: string[]; tags: string[] };
    };

    expect(response.status).toBe(200);
    expect(payload.source).toBe("ai");
    expect(payload.fields.name).toBe("Dust Bot");
    expect(payload.fields.categories).toEqual(["games"]);
    expect(payload.fields.tags).toContain("browser-game");
  });

  it("blocks hostnames that resolve to private addresses", async () => {
    const fetchMock = asFetch(async () => htmlResponse());
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: async () => ["127.0.0.1"],
    });

    const response = await handle(prefillRequest({ url: "http://127.0.0.1.nip.io:8123/" }));

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("blocks redirects to private addresses", async () => {
    const fetchMock = asFetch(
      async () =>
        new Response(null, { status: 302, headers: { location: "https://inner.example/" } }),
    );
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: async (hostname) =>
        hostname === "dustbot.example" ? ["93.184.216.34"] : ["10.0.0.7"],
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({ ok: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(PAGE_URL);
  });

  it("fails closed when DNS returns no addresses", async () => {
    const fetchMock = asFetch(async () => htmlResponse());
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: async () => [],
    });

    const response = await handle(prefillRequest({ url: PAGE_URL }));

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rate limits repeated prefill requests from one address", async () => {
    const fetchMock = asFetch(async () => htmlResponse());
    const handle = createPrefillHandler({
      fetchImpl: fetchMock as unknown as typeof fetch,
      resolveHost: publicResolver,
      now: () => 1_000_000,
    });

    for (let index = 0; index < 10; index += 1) {
      const response = await handle(prefillRequest({ url: PAGE_URL }));
      expect(response.status).toBe(200);
    }
    const limited = await handle(prefillRequest({ url: PAGE_URL }));
    expect(limited.status).toBe(429);
    await expect(limited.json()).resolves.toEqual({
      ok: false,
      error: "Too many prefill requests. Wait a minute and try again.",
    });
  });
});
