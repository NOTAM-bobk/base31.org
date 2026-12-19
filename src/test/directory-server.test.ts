// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleDirectoryRequest } from "@/lib/directory-api.server";

const VOTER_A = "11111111-1111-4111-8111-111111111111";
const VOTER_B = "22222222-2222-4222-8222-222222222222";
const DESCRIPTION = "A small game about a dusty robot and its many hats.";
const NO_SLASH_URL = "https://aidimedimebaby.video";
const SITE_URL = "https://milk-and-cookies.example/";
const SUBMIT_FIELDS = {
  maker: "Maya Chen",
  email: "maya@example.com",
  pricing: "free",
  tags: ["design", "community"],
};

function workerJson(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function postRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://newbase.test/api/directory", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `nb_voter=${VOTER_A}`,
      "sec-fetch-site": "same-origin",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

function submitBody(overrides: Record<string, unknown> = {}) {
  return {
    action: "submit",
    name: "Milk and Cookies",
    url: SITE_URL,
    description: DESCRIPTION,
    category: "design",
    categories: ["design"],
    ...SUBMIT_FIELDS,
    ...overrides,
  };
}

function githubFile(list: unknown[], sha = "sha-1") {
  return workerJson({ content: Buffer.from(JSON.stringify(list)).toString("base64"), sha });
}

let savedEnv: Record<string, string | undefined> = {};
const PUBLISH_ENV = [
  "GITHUB_TOKEN",
  "BASE31_GITHUB_REPO",
  "BASE31_GITHUB_BRANCH",
  "BASE31_SUBMIT_URL",
];

beforeEach(() => {
  savedEnv = {};
  for (const key of PUBLISH_ENV) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
});

afterEach(() => {
  for (const key of PUBLISH_ENV) {
    const value = savedEnv[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("directory API route", () => {
  it("loads shared state, maps vote URLs to listed URLs, and sets a visitor cookie", async () => {
    const submission = {
      id: "sub-1",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    const fetchMock = vi.fn().mockResolvedValueOnce(
      workerJson({
        // The Worker stores the normalized URL with a trailing slash.
        votes: { [`${NO_SLASH_URL}/`]: 2, [SITE_URL]: 1, "https://unknown.example/": 4 },
        votedUrls: [`${NO_SLASH_URL}/`, SITE_URL],
        submissions: [
          submission,
          { ...submission, id: "dup-builtin", url: "https://crokocat.com/game/dustbot/" },
          {
            ...submission,
            id: "sub-mash",
            name: "Mash Site",
            url: "https://mash.example/",
            description: "Fun schopl wprk d f t t be co. Fbf f iid iir",
          },
        ],
        mySubmissionIds: ["sub-1", "dup-builtin"],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(
      new Request("https://newbase.test/api/directory"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const data = (await response.json()) as {
      votes: Record<string, number>;
      votedUrls: string[];
      submissions: {
        id: string;
        name: string;
        maker?: string;
        pricing?: string;
        tags?: string[];
      }[];
      mySubmissionIds: string[];
    };
    expect(data.votes).toEqual({ [NO_SLASH_URL]: 2, [SITE_URL]: 1, "https://unknown.example/": 4 });
    expect(data.votedUrls).toEqual([NO_SLASH_URL, SITE_URL]);
    expect(data.submissions.map((item) => item.id)).toEqual(["sub-1"]);
    expect(data.submissions[0]).toMatchObject({
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
    });
    expect(data.mySubmissionIds).toEqual(["sub-1"]);

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toMatch(
      /^nb_voter=[0-9a-f-]{36}; Path=\/; HttpOnly; SameSite=Lax; Max-Age=31536000; Secure$/,
    );
    const voterId = setCookie.split(";")[0]!.split("=")[1]!;
    expect(fetchMock).toHaveBeenCalledWith(
      `https://newbase-api.mathclass.uk/state?voter=${voterId}`,
      expect.objectContaining({ headers: { accept: "application/json" } }),
    );
  });

  it("reuses an existing visitor cookie without setting a new one", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        workerJson({ votes: {}, votedUrls: [], submissions: [], mySubmissionIds: [] }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(
      new Request("http://localhost:3000/api/directory", {
        headers: { cookie: `nb_voter=${VOTER_B}` },
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      `https://newbase-api.mathclass.uk/state?voter=${VOTER_B}`,
      expect.any(Object),
    );
  });

  it("maps weekly vote totals onto listed URLs and passes week details from vote responses", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        workerJson({
          votes: { [NO_SLASH_URL]: 3 },
          votedUrls: [],
          weekVotedUrls: [`${NO_SLASH_URL}/`],
          submissions: [],
          mySubmissionIds: [],
          weeklyVotes: {
            "0": { [`${NO_SLASH_URL}/`]: 2 },
            "2": { [SITE_URL]: 1 },
          },
        }),
      )
      .mockResolvedValueOnce(
        workerJson({
          ok: true,
          voted: true,
          votes: 3,
          votedUrls: [`${NO_SLASH_URL}/`],
          weekVotedUrls: [`${NO_SLASH_URL}/`],
          week: 12,
          weekVotes: 2,
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const stateResponse = await handleDirectoryRequest(
      new Request("https://newbase.test/api/directory", {
        headers: { cookie: `nb_voter=${VOTER_A}` },
      }),
    );
    expect(stateResponse.status).toBe(200);
    const state = (await stateResponse.json()) as {
      weeklyVotes: Record<string, Record<string, number>>;
      weekVotedUrls: string[];
    };
    expect(state.weeklyVotes).toEqual({
      "0": { [NO_SLASH_URL]: 2 },
      "2": { [SITE_URL]: 1 },
    });
    expect(state.weekVotedUrls).toEqual([NO_SLASH_URL]);

    const voteResponse = await handleDirectoryRequest(
      postRequest({ action: "toggle-vote", url: NO_SLASH_URL }),
    );
    expect(voteResponse.status).toBe(200);
    await expect(voteResponse.json()).resolves.toMatchObject({
      ok: true,
      voted: true,
      votes: 3,
      week: 12,
      weekVotes: 2,
      weekVotedUrls: [`${NO_SLASH_URL}/`],
    });
  });

  it("returns a friendly error when the shared backend is unavailable", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("network down"));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(
      new Request("https://newbase.test/api/directory", {
        headers: { cookie: `nb_voter=${VOTER_A}` },
      }),
    );

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: "Live votes are unavailable right now.",
    });
  });

  it("forwards a vote toggle with the visitor id and exact site URL", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        workerJson({ ok: true, voted: true, votes: 3, votedUrls: [`${NO_SLASH_URL}/`] }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(
      postRequest({ action: "toggle-vote", url: NO_SLASH_URL }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ ok: true, voted: true, votes: 3 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://newbase-api.mathclass.uk/vote");
    expect(JSON.parse(String(init.body))).toEqual({ voterId: VOTER_A, siteUrl: NO_SLASH_URL });
  });

  it("maps vote limit and invalid vote errors from the backend", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(workerJson({ error: "vote_limit" }, 429))
      .mockResolvedValueOnce(workerJson({ error: "invalid_url" }, 400));
    vi.stubGlobal("fetch", fetchMock);

    const limited = await handleDirectoryRequest(
      postRequest({ action: "toggle-vote", url: NO_SLASH_URL }),
    );
    expect(limited.status).toBe(429);
    await expect(limited.json()).resolves.toEqual({
      error: "You have reached the vote limit for this browser.",
    });

    const invalid = await handleDirectoryRequest(
      postRequest({ action: "toggle-vote", url: NO_SLASH_URL }),
    );
    expect(invalid.status).toBe(400);
    await expect(invalid.json()).resolves.toEqual({ error: "That site address is not valid." });
  });

  it("rejects malformed vote URLs and cross-site requests", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const invalid = await handleDirectoryRequest(
      postRequest({ action: "toggle-vote", url: "javascript:alert(1)" }),
    );
    expect(invalid.status).toBe(400);
    await expect(invalid.json()).resolves.toEqual({ error: "That site address is not valid." });

    const crossSite = await handleDirectoryRequest(
      postRequest({ action: "toggle-vote", url: NO_SLASH_URL }, { "sec-fetch-site": "cross-site" }),
    );
    expect(crossSite.status).toBe(403);
    await expect(crossSite.json()).resolves.toEqual({
      error: "Cross-site requests are not allowed.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("blocks submissions that duplicate built-in sites before calling the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(
      postRequest(
        submitBody({
          name: "Dust Bot Again",
          url: "https://www.crokocat.com/game/dustbot",
          category: "games",
        }),
      ),
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ error: "Dust Bot is already on base31.org." });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("validates submissions and publishes new sites with all details to the backend", async () => {
    const created = {
      id: "sub-created",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(workerJson({ ok: true, submission: created }, 201))
      .mockResolvedValueOnce(
        workerJson(
          {
            success: true,
            submission: { name: "Milk and Cookies", url: SITE_URL, tags: ["design", "community"] },
          },
          201,
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const invalid = await handleDirectoryRequest(postRequest(submitBody({ name: "M" })));
    expect(invalid.status).toBe(400);
    await expect(invalid.json()).resolves.toMatchObject({ error: expect.any(String) });
    expect(fetchMock).not.toHaveBeenCalled();

    const badTags = await handleDirectoryRequest(postRequest(submitBody({ tags: ["only-one"] })));
    expect(badTags.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const lowQuality = await handleDirectoryRequest(
      postRequest(submitBody({ description: "A cool free site for cool free things." })),
    );
    expect(lowQuality.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const keyboardMash = await handleDirectoryRequest(
      postRequest(submitBody({ description: "Fun schopl wprk d f t t be co. Fbf f iid iir" })),
    );
    expect(keyboardMash.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const response = await handleDirectoryRequest(
      postRequest(
        submitBody({
          name: "  Milk and Cookies  ",
          url: "milk-and-cookies.example",
        }),
      ),
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      submission: created,
      base31Published: true,
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://newbase-api.mathclass.uk/submit");
    expect(JSON.parse(String(init.body))).toEqual({
      voterId: VOTER_A,
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      email: "maya@example.com",
      pricing: "free",
      tags: ["design", "community"],
    });

    // The listing is also published to base31.org, which commits it to
    // config/submissions.json in NOTAM-bobk/base31 on GitHub.
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [publishUrl, publishInit] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(publishUrl).toBe(
      "https://base31-directory-counter.sawyerbobk563.workers.dev/request-url",
    );
    expect(publishInit.method).toBe("POST");
    expect(JSON.parse(String(publishInit.body))).toEqual({
      url: SITE_URL,
      title: "Milk and Cookies",
      note: DESCRIPTION,
      tags: ["design", "community"],
    });
  });

  it("forwards optional maker link, language and launch year and validates them", async () => {
    const created = {
      id: "sub-extra",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      makerUrl: "https://maya.example/work",
      language: "French",
      launchYear: 2023,
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(workerJson({ ok: true, submission: created }, 201))
      .mockResolvedValueOnce(workerJson({ success: true }, 201));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(
      postRequest(
        submitBody({
          makerUrl: "maya.example/work",
          language: "French",
          launchYear: "2023",
        }),
      ),
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      submission: {
        makerUrl: "https://maya.example/work",
        language: "French",
        launchYear: 2023,
      },
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://newbase-api.mathclass.uk/submit");
    expect(JSON.parse(String(init.body))).toMatchObject({
      makerUrl: "https://maya.example/work",
      language: "French",
      launchYear: 2023,
    });

    const invalidCases = [
      submitBody({ makerUrl: "not a url" }),
      submitBody({ language: "Klingon" }),
      submitBody({ launchYear: 1980 }),
    ];
    for (const body of invalidCases) {
      const invalid = await handleDirectoryRequest(postRequest(body));
      expect(invalid.status).toBe(400);
      await expect(invalid.json()).resolves.toMatchObject({ error: expect.any(String) });
    }
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps a published listing when the base31.org publish fails", async () => {
    const created = {
      id: "sub-created",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(workerJson({ ok: true, submission: created }, 201))
      .mockRejectedValueOnce(new Error("base31 offline"));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(postRequest(submitBody()));

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      submission: created,
      base31Published: false,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("commits the listing to base31's GitHub config even when its Worker is rate limited", async () => {
    process.env["GITHUB_TOKEN"] = "ghp_test";
    const created = {
      id: "sub-created",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    const existing = [
      { name: "Old Site", url: "https://old.example/", tags: ["art"], addedAt: "2026-01-02" },
    ];
    const requests: {
      url: string;
      method: string;
      headers: Record<string, string>;
      body?: string;
    }[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = typeof init?.body === "string" ? init.body : undefined;
      requests.push({ url, method, headers, ...(body !== undefined ? { body } : {}) });
      if (url === "https://newbase-api.mathclass.uk/submit") {
        return workerJson({ ok: true, submission: created }, 201);
      }
      if (url === "https://base31-directory-counter.sawyerbobk563.workers.dev/request-url") {
        return workerJson({ error: "Too many requests. Please try again later." }, 429);
      }
      if (
        url ===
          "https://api.github.com/repos/NOTAM-bobk/base31/contents/config/submissions.json?ref=main" &&
        method === "GET"
      ) {
        return githubFile(existing, "sha-1");
      }
      if (
        url === "https://api.github.com/repos/NOTAM-bobk/base31/contents/config/submissions.json" &&
        method === "PUT"
      ) {
        return workerJson({ content: { sha: "sha-2" } }, 200);
      }
      throw new Error(`Unexpected fetch ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(postRequest(submitBody()));

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      submission: created,
      base31Published: true,
    });
    const put = requests.find((request) => request.method === "PUT");
    expect(put).toBeDefined();
    expect(put?.headers["Authorization"]).toBe("Bearer ghp_test");
    const putBody = JSON.parse(put?.body ?? "{}") as {
      message: string;
      content: string;
      branch: string;
      sha: string;
    };
    expect(putBody.message).toBe("Add submitted URL: Milk and Cookies");
    expect(putBody.branch).toBe("main");
    expect(putBody.sha).toBe("sha-1");
    const list = JSON.parse(Buffer.from(putBody.content, "base64").toString("utf8")) as {
      name: string;
      url: string;
      tags: string[];
      addedAt: string;
    }[];
    expect(list).toHaveLength(2);
    expect(list[0]).toEqual(existing[0]);
    expect(list[1]).toMatchObject({
      name: "Milk and Cookies",
      url: SITE_URL,
      tags: ["design", "community"],
    });
    expect(list[1]?.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("re-reads base31's config after a GitHub write conflict", async () => {
    process.env["GITHUB_TOKEN"] = "ghp_test";
    const created = {
      id: "sub-created",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    let reads = 0;
    const puts: string[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      if (url === "https://newbase-api.mathclass.uk/submit") {
        return workerJson({ ok: true, submission: created }, 201);
      }
      if (url.endsWith("/request-url")) return workerJson({ error: "nope" }, 500);
      if (url.includes("api.github.com/repos/NOTAM-bobk/base31/contents/config/submissions.json")) {
        if (method === "GET") {
          reads += 1;
          const list =
            reads === 1
              ? []
              : [
                  {
                    name: "Other",
                    url: "https://other.example/",
                    tags: ["new"],
                    addedAt: "2026-02-01",
                  },
                ];
          return githubFile(list, `sha-${reads}`);
        }
        if (method === "PUT") {
          puts.push(String(init?.body ?? ""));
          return puts.length === 1
            ? workerJson({ message: "Conflict" }, 409)
            : workerJson({ content: { sha: "sha-final" } }, 200);
        }
      }
      throw new Error(`Unexpected fetch ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(postRequest(submitBody()));

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      submission: created,
      base31Published: true,
    });
    expect(reads).toBe(2);
    expect(puts).toHaveLength(2);
    const second = JSON.parse(puts[1] ?? "{}") as { sha: string; content: string };
    expect(second.sha).toBe("sha-2");
    const list = JSON.parse(Buffer.from(second.content, "base64").toString("utf8")) as {
      url: string;
    }[];
    expect(list.map((entry) => entry.url)).toEqual(["https://other.example/", SITE_URL]);
  });

  it("treats a listing already in base31's config as published without writing again", async () => {
    process.env["GITHUB_TOKEN"] = "ghp_test";
    const created = {
      id: "sub-created",
      name: "Milk and Cookies",
      url: SITE_URL,
      description: DESCRIPTION,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "community"],
      createdAt: 1_700_000_000_000,
    };
    let putCount = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      if (url === "https://newbase-api.mathclass.uk/submit") {
        return workerJson({ ok: true, submission: created }, 201);
      }
      if (url.endsWith("/request-url")) return workerJson({ error: "rate limited" }, 429);
      if (url.includes("api.github.com") && method === "GET") {
        return githubFile([
          {
            name: "Milk and Cookies",
            url: SITE_URL.replace(/\/$/, ""),
            tags: [],
            addedAt: "2026-03-04",
          },
        ]);
      }
      if (url.includes("api.github.com") && method === "PUT") {
        putCount += 1;
        return workerJson({}, 200);
      }
      throw new Error(`Unexpected fetch ${method} ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleDirectoryRequest(postRequest(submitBody()));

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      submission: created,
      base31Published: true,
    });
    expect(putCount).toBe(0);
  });

  it("maps the vote requirement and other backend errors when publishing", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(workerJson({ error: "vote_required", required: 3, votes: 1 }, 403))
      .mockResolvedValueOnce(workerJson({ error: "duplicate", name: "Milk and Cookies" }, 409))
      .mockResolvedValueOnce(workerJson({ error: "submit_limit" }, 429))
      .mockResolvedValueOnce(workerJson({ error: "full" }, 503))
      .mockResolvedValueOnce(workerJson({ error: "invalid_email" }, 400))
      .mockResolvedValueOnce(workerJson({ error: "invalid_maker_url" }, 400))
      .mockResolvedValueOnce(workerJson({ error: "invalid_language" }, 400))
      .mockResolvedValueOnce(workerJson({ error: "invalid_launch_year" }, 400));
    vi.stubGlobal("fetch", fetchMock);

    const gated = await handleDirectoryRequest(postRequest(submitBody()));
    expect(gated.status).toBe(403);
    await expect(gated.json()).resolves.toEqual({
      error: "Vote for 3 other sites before submitting yours.",
    });

    const duplicate = await handleDirectoryRequest(postRequest(submitBody()));
    expect(duplicate.status).toBe(409);
    await expect(duplicate.json()).resolves.toEqual({
      error: "Milk and Cookies is already on base31.org.",
    });

    const limited = await handleDirectoryRequest(postRequest(submitBody()));
    expect(limited.status).toBe(429);
    await expect(limited.json()).resolves.toEqual({
      error: "You have reached the submission limit for this browser.",
    });

    const full = await handleDirectoryRequest(postRequest(submitBody()));
    expect(full.status).toBe(503);
    await expect(full.json()).resolves.toEqual({
      error: "The directory is not accepting new sites right now.",
    });

    for (let index = 0; index < 3; index += 1) {
      const invalidField = await handleDirectoryRequest(postRequest(submitBody()));
      expect(invalidField.status).toBe(400);
      await expect(invalidField.json()).resolves.toEqual({
        error: "Check your site details and try again.",
      });
    }
  });
});
