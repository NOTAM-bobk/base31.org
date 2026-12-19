import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rankSites } from "@/data/rank";
import { sites } from "@/data/sites";
import {
  addSubmission,
  findListedSite,
  getDirectoryState,
  resetDirectoryStoreForTests,
  retryDirectory,
  setDirectoryForTests,
  toggleVote,
  useAllSites,
  type NewSubmissionInput,
  type UserSubmission,
} from "@/lib/directory-store";
import { LAUNCHED_AT_MS } from "@/lib/launch-time";
import { RANK_WEEK_MS, rankWeekIndexAt } from "@/lib/rank-weeks";
import { canonicalUrlKey, normalizeSubmissionUrl, titleFromHost } from "@/lib/site-url";

const validDescription = "A calm corner for small experiments and useful tools.";
const DUST_URL = "https://crokocat.com/game/dustbot/";
const COAT_CHECK_URL = "https://milly.one/the-coat-check";
const VOTE_URL = "https://aidimedimebaby.video";
const SUPPORT_VOTES = [DUST_URL, COAT_CHECK_URL, VOTE_URL];

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

function submission(overrides: Partial<UserSubmission> = {}): UserSubmission {
  return {
    id: "sub-example",
    name: "Example Corner",
    url: "https://example.com/",
    description: validDescription,
    category: "design",
    categories: ["design"],
    maker: "Maya Chen",
    pricing: "free",
    tags: ["design", "tools"],
    createdAt: 1_700_000_000_000,
    ...overrides,
  };
}

function newSubmission(overrides: Partial<NewSubmissionInput> = {}): NewSubmissionInput {
  return {
    name: "Example Corner",
    url: "example.com",
    description: validDescription,
    category: "design",
    maker: "Maya Chen",
    email: "maya@example.com",
    pricing: "free",
    tags: ["design", "tools"],
    ...overrides,
  };
}

/** Give this visitor three votes so the submission gate is open. */
function giveSupportVotes(votedUrls: string[] = SUPPORT_VOTES) {
  setDirectoryForTests({ votedUrls });
}

beforeEach(() => {
  resetDirectoryStoreForTests();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("site URL helpers", () => {
  it("normalizes a bare domain and keeps paths", () => {
    expect(normalizeSubmissionUrl("example.com")).toEqual({
      ok: true,
      url: "https://example.com/",
      host: "example.com",
    });
    expect(normalizeSubmissionUrl("https://www.example.com/demo?x=1#top")).toEqual({
      ok: true,
      url: "https://www.example.com/demo?x=1",
      host: "example.com",
    });
  });

  it("rejects local, private, empty, and non-web addresses", () => {
    for (const bad of [
      "",
      "localhost:3000",
      "http://127.0.0.1:5173",
      "http://192.168.1.4",
      "javascript:alert(1)",
      "ftp://example.com",
      "not a url",
    ]) {
      expect(normalizeSubmissionUrl(bad).ok).toBe(false);
    }
  });

  it("compares duplicates without www, query, hash, or trailing slash", () => {
    expect(canonicalUrlKey("https://www.Example.com/demo/?utm_source=x#section")).toBe(
      "example.com/demo",
    );
    expect(canonicalUrlKey("example.com/demo")).toBe("example.com/demo");
  });

  it("builds a starter name from a host", () => {
    expect(titleFromHost("www.tiny-tools.io")).toBe("Tiny Tools");
    expect(titleFromHost("crokocat.com")).toBe("Crokocat");
  });
});

describe("directory store", () => {
  it("loads shared totals, submissions, and this visitor's picks from the backend", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        votes: { [DUST_URL]: 2 },
        weeklyVotes: { "0": { [DUST_URL]: 1 } },
        votedUrls: [DUST_URL],
        submissions: [submission()],
        mySubmissionIds: ["sub-example"],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    resetDirectoryStoreForTests({ autoLoad: true });

    await retryDirectory();

    const state = getDirectoryState();
    expect(state.status).toBe("ready");
    expect(state.votes).toEqual({ [DUST_URL]: 2 });
    expect(state.weeklyVotes).toEqual({ 0: { [DUST_URL]: 1 } });
    expect(state.votedUrls).toEqual([DUST_URL]);
    expect(state.weekVotedUrls).toEqual([DUST_URL]);
    expect(state.submissions[0]?.name).toBe("Example Corner");
    expect(state.submissions[0]).toMatchObject({
      maker: "Maya Chen",
      pricing: "free",
      tags: ["design", "tools"],
    });
    expect(state.mySubmissionIds).toEqual(["sub-example"]);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/directory",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("shows an error when the shared backend cannot be reached", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);
    resetDirectoryStoreForTests({ autoLoad: true });

    await retryDirectory();

    expect(getDirectoryState()).toMatchObject({ status: "error", error: "offline" });
  });

  it("asks for votes on other sites before accepting a submission", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(await addSubmission(newSubmission())).toEqual({
      ok: false,
      error: "Vote for 3 other sites before submitting yours.",
    });

    giveSupportVotes(SUPPORT_VOTES.slice(0, 2));
    expect(await addSubmission(newSubmission())).toEqual({
      ok: false,
      error: "Vote for 3 other sites before submitting yours.",
    });
    expect(fetchMock).not.toHaveBeenCalled();

    // Voting for the site itself does not count toward the three support votes.
    giveSupportVotes([DUST_URL, COAT_CHECK_URL, "https://example.com/"]);
    expect(await addSubmission(newSubmission())).toEqual({
      ok: false,
      error: "Vote for 3 other sites before submitting yours.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("publishes a submission to the backend with all details and adds it to shared sites", async () => {
    const created = submission();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, submission: created, base31Published: true }, 201),
      );
    vi.stubGlobal("fetch", fetchMock);
    giveSupportVotes();

    const result = await addSubmission(newSubmission());

    expect(result).toEqual({ ok: true, submission: created, base31Published: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/directory",
      expect.objectContaining({ method: "POST" }),
    );
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(request.body))).toEqual({
      action: "submit",
      name: "Example Corner",
      url: "https://example.com/",
      description: validDescription,
      category: "design",
      categories: ["design"],
      maker: "Maya Chen",
      email: "maya@example.com",
      pricing: "free",
      tags: ["design", "tools"],
    });
    expect(getDirectoryState().submissions[0]?.name).toBe("Example Corner");
    expect(getDirectoryState().mySubmissionIds).toContain(created.id);
  });

  it("blocks duplicates of built-in sites and shared submissions", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, submission: submission(), base31Published: true }, 201),
      );
    vi.stubGlobal("fetch", fetchMock);
    giveSupportVotes();

    expect(findListedSite("https://www.crokocat.com/game/dustbot", [])?.name).toBe("Dust Bot");

    const first = await addSubmission(newSubmission());
    expect(first.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const duplicate = await addSubmission(
      newSubmission({ name: "Another Name", url: "https://www.example.com/" }),
    );
    expect(duplicate).toEqual({ ok: false, error: "Example Corner is already on base31.org." });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns the backend message when the shared directory rejects a duplicate", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(
          { error: "Example Corner is already on base31.org.", name: "Example Corner" },
          409,
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    giveSupportVotes();

    const result = await addSubmission(newSubmission({ name: "Another Name" }));

    expect(result).toEqual({ ok: false, error: "Example Corner is already on base31.org." });
    expect(getDirectoryState().submissions).toHaveLength(0);
  });

  it("rejects invalid details before calling the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    giveSupportVotes();

    const invalidInputs: Partial<NewSubmissionInput>[] = [
      { name: "A" },
      { description: "Too short" },
      { description: "A cool free site for cool free things." },
      { description: "THIS IS AN AMAZING WEBSITE FOR EVERYONE." },
      { description: "Example example example example example example." },
      { description: "Insert your description here for this site." },
      { description: "Fun schopl wprk d f t t be co. Fbf f iid iir" },
      { description: "asdf asdf qwer zxcv bnm" },
      { description: "qwerty uiop lkjh fghj vbnm" },
      { maker: "A" },
      { makerUrl: "not a url" },
      { makerUrl: "javascript:alert(1)" },
      { language: "Klingon" },
      { launchYear: 1980 },
      { email: "not-an-email" },
      { pricing: "" },
      { tags: ["only-one"] },
      { tags: ["ok", "x"] },
      { category: "not-a-category" as NewSubmissionInput["category"] },
      { categories: [] },
      { categories: ["design", "games", "quizzes", "media"] },
    ];

    for (const override of invalidInputs) {
      expect(await addSubmission(newSubmission(override))).toMatchObject({ ok: false });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends optional maker link, language and launch year and keeps them on shared sites", async () => {
    const created = submission({
      makerUrl: "https://maya.example/work",
      language: "Spanish",
      launchYear: 2024,
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, submission: created, base31Published: true }, 201),
      );
    vi.stubGlobal("fetch", fetchMock);
    giveSupportVotes();

    const result = await addSubmission(
      newSubmission({
        makerUrl: "maya.example/work",
        language: "Spanish",
        launchYear: 2024,
      }),
    );

    expect(result).toEqual({ ok: true, submission: created, base31Published: true });
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(request.body))).toMatchObject({
      makerUrl: "https://maya.example/work",
      language: "Spanish",
      launchYear: 2024,
    });
    const { result: sitesResult } = renderHook(() => useAllSites());
    const added = sitesResult.current.find(
      (site) => site.isUserSubmitted && site.url === "https://example.com/",
    );
    expect(added).toMatchObject({
      makerUrl: "https://maya.example/work",
      language: "Spanish",
      launchYear: 2024,
    });
  });

  it("marks submissions as mine only for this visitor's ids and keeps listing details", () => {
    const mine = submission({ id: "mine", name: "Mine", url: "https://example.com/" });
    const theirs = submission({
      id: "theirs",
      name: "Theirs",
      url: "https://example.org/",
      category: "quizzes",
      pricing: "freemium",
      tags: ["quiz", "fun"],
      makerUrl: "https://maya.example/studio",
      language: "French",
      launchYear: 2023,
      createdAt: 1_700_000_000_100,
    });
    resetDirectoryStoreForTests({
      data: { submissions: [theirs, mine], mySubmissionIds: ["mine"] },
    });

    const { result } = renderHook(() => useAllSites());
    const submitted = result.current.filter((site) => site.isUserSubmitted);

    expect(result.current).toHaveLength(sites.length + 2);
    expect(submitted.map((site) => site.name)).toEqual(["Theirs", "Mine"]);
    expect(submitted.map((site) => site.isMine)).toEqual([false, true]);
    expect(submitted[0]).toMatchObject({
      maker: "Maya Chen",
      makerUrl: "https://maya.example/studio",
      language: "French",
      launchYear: 2023,
      pricing: "freemium",
      tags: ["quiz", "fun"],
    });
  });

  it("toggles a vote optimistically and applies the shared total from the backend", async () => {
    let resolveFetch: (response: Response) => void = () => {};
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const pending = toggleVote(VOTE_URL);
    expect(getDirectoryState().votedUrls).toContain(VOTE_URL);
    expect(getDirectoryState().votes[VOTE_URL]).toBe(1);

    resolveFetch(jsonResponse({ ok: true, voted: true, votes: 4, votedUrls: [`${VOTE_URL}/`] }));
    await expect(pending).resolves.toEqual({ ok: true, voted: true, votes: 4 });
    expect(getDirectoryState().votedUrls).toEqual([VOTE_URL]);
    expect(getDirectoryState().votes[VOTE_URL]).toBe(4);

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true, voted: false, votes: 3 }));
    await expect(toggleVote(VOTE_URL)).resolves.toEqual({ ok: true, voted: false, votes: 3 });
    expect(getDirectoryState().votedUrls).not.toContain(VOTE_URL);
    expect(getDirectoryState().votes[VOTE_URL]).toBe(3);
  });

  it("updates the current week's totals when a vote is saved", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + 4 * RANK_WEEK_MS + 5_000);
    const currentWeek = rankWeekIndexAt(Date.now());
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        jsonResponse({
          ok: true,
          voted: true,
          votes: 5,
          votedUrls: [VOTE_URL],
          week: currentWeek,
          weekVotes: 2,
        }),
      ),
    );
    resetDirectoryStoreForTests({
      data: {
        votes: { [VOTE_URL]: 4 },
        weeklyVotes: { [currentWeek]: { [VOTE_URL]: 1 } },
      },
    });

    await expect(toggleVote(VOTE_URL)).resolves.toEqual({ ok: true, voted: true, votes: 5 });

    expect(getDirectoryState().weeklyVotes[currentWeek]?.[VOTE_URL]).toBe(2);
    expect(getDirectoryState().weeklyVotes[currentWeek - 1]).toBeUndefined();
  });

  it("keeps closed-week totals final when a site was voted in an earlier week", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + 4 * RANK_WEEK_MS + 5_000);
    const currentWeek = rankWeekIndexAt(Date.now());
    const closedWeek = currentWeek - 2;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, voted: true, votes: 1, week: currentWeek, weekVotes: 1 }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ ok: true, voted: false, votes: 0, week: currentWeek, weekVotes: 0 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    resetDirectoryStoreForTests({
      data: {
        votes: { [VOTE_URL]: 1 },
        weeklyVotes: { [closedWeek]: { [VOTE_URL]: 1 } },
        votedUrls: [VOTE_URL],
        weekVotedUrls: [],
      },
    });

    // The open week starts unpressed even though the visitor voted in the past.
    expect(getDirectoryState().weekVotedUrls).toEqual([]);
    await expect(toggleVote(VOTE_URL)).resolves.toEqual({ ok: true, voted: true, votes: 1 });
    expect(getDirectoryState()).toMatchObject({
      votes: { [VOTE_URL]: 1 },
      votedUrls: [VOTE_URL],
      weekVotedUrls: [VOTE_URL],
    });
    expect(getDirectoryState().weeklyVotes).toEqual({
      [closedWeek]: { [VOTE_URL]: 1 },
      [currentWeek]: { [VOTE_URL]: 1 },
    });

    // Unvoting in the open week removes only that week's count.
    await expect(toggleVote(VOTE_URL)).resolves.toEqual({ ok: true, voted: false, votes: 0 });
    expect(getDirectoryState().votes[VOTE_URL]).toBeUndefined();
    expect(getDirectoryState().votedUrls).toEqual([]);
    expect(getDirectoryState().weekVotedUrls).toEqual([]);
    expect(getDirectoryState().weeklyVotes).toEqual({ [closedWeek]: { [VOTE_URL]: 1 } });
  });

  it("rolls back an optimistic vote when the backend fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: "Could not save your vote right now." }, 503));
    vi.stubGlobal("fetch", fetchMock);

    const result = await toggleVote(VOTE_URL);

    expect(result).toEqual({ ok: false, error: "Could not save your vote right now." });
    expect(getDirectoryState().votedUrls).toEqual([]);
    expect(getDirectoryState().votes[VOTE_URL]).toBeUndefined();
  });
});

describe("leaderboard data", () => {
  it("gives every site zero votes until someone votes", () => {
    const ranked = rankSites(sites);
    expect(ranked.slice(0, 3).map((entry) => entry.site.name)).toEqual([
      "Dust Bot",
      "Crazy Frog AI Video Generator",
      "Bulin 47 AI Video Generator",
    ]);
    expect(ranked.every((entry) => entry.votes === 0 && entry.movement === 0)).toBe(true);
  });

  it("ranks by real shared vote totals and keeps ties in curated order", () => {
    const dust = sites.find((site) => site.url === DUST_URL)!;
    const coat = sites.find((site) => site.url === COAT_CHECK_URL)!;
    const ranked = rankSites(sites, {
      [dust.url]: 2,
      [coat.url]: 2,
      [sites[1]!.url]: 1,
    });

    expect(ranked[0]?.site.name).toBe("Dust Bot");
    expect(ranked[1]?.site.name).toBe("The Coat Check");
    expect(ranked[1]).toMatchObject({ votes: 2, rank: 2, baseRank: 18, movement: 16 });
    expect(ranked[2]?.site.name).toBe("Crazy Frog AI Video Generator");
    expect(ranked[2]?.votes).toBe(1);
    expect(ranked[3]?.votes).toBe(0);
  });

  it("puts zero-vote submissions after built-ins and ranks them when voted", () => {
    const submitted = {
      name: "Example Corner",
      url: "https://example.com/",
      description: validDescription,
      category: "design" as const,
      submittedAt: 1_700_000_000_000,
      isUserSubmitted: true,
    };
    const allSites = [submitted, ...sites];

    const withoutVotes = rankSites(allSites);
    const zeroVoteEntry = withoutVotes.find((entry) => entry.site.url === submitted.url);
    expect(zeroVoteEntry).toMatchObject({
      rank: sites.length + 1,
      votes: 0,
      movement: 0,
    });

    const voted = rankSites(allSites, { [submitted.url]: 1 });
    const votedEntry = voted.find((entry) => entry.site.url === submitted.url);
    expect(votedEntry).toMatchObject({
      rank: 1,
      votes: 1,
      voted: false,
      movement: sites.length,
    });
  });
});
