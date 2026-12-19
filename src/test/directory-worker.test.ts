// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { LAUNCHED_AT_MS } from "@/lib/launch-time";
import { RANK_WEEK_MS } from "@/lib/rank-weeks";
import { DirectoryStore } from "../../worker/directory-api.js";
const VOTER_A = "11111111-1111-4111-8111-111111111111";
const VOTER_B = "22222222-2222-4222-8222-222222222222";
const DESCRIPTION = "A small game about a dusty robot and its many hats.";
const SUPPORT_URLS = [
  "https://aidimedimebaby.video",
  "https://krillion.me/",
  "https://mimicparty.me/",
];
const SUBMIT_FIELDS = {
  maker: "Maya Chen",
  email: "maya@example.com",
  pricing: "free",
  tags: ["game", "daily"],
};

function createStore(initialState?: unknown) {
  const data = new Map<string, unknown>();
  if (initialState !== undefined) data.set("state", structuredClone(initialState));
  let initializing: Promise<unknown> = Promise.resolve();

  const ctx = {
    storage: {
      get: async (key: string) => data.get(key),
      put: async (key: string, value: unknown) => {
        data.set(key, structuredClone(value));
      },
    },
    blockConcurrencyWhile: (callback: () => Promise<void> | void) => {
      initializing = Promise.resolve().then(callback);
    },
  };

  const store = new DirectoryStore(ctx);
  return { store, data, ready: () => initializing };
}

function getState(store: DirectoryStore, voterId: string) {
  return store.fetch(new Request(`https://worker.test/state?voter=${encodeURIComponent(voterId)}`));
}

function postJson(store: DirectoryStore, path: string, body: unknown) {
  return store.fetch(
    new Request(`https://worker.test${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

async function castVotes(store: DirectoryStore, voterId: string, siteUrls: string[]) {
  for (const siteUrl of siteUrls) {
    const response = await postJson(store, "/vote", { voterId, siteUrl });
    expect(response.status).toBe(200);
  }
}

afterEach(() => {
  vi.useRealTimers();
});

describe("DirectoryStore worker", () => {
  it("groups active votes into seven-day windows counted from launch", async () => {
    const siteA = "https://aidimedimebaby.video/";
    const siteB = "https://krillion.me/";
    const { store, ready } = createStore({
      votes: {
        [siteA]: {
          [VOTER_A]: LAUNCHED_AT_MS + 1_000,
          [VOTER_B]: LAUNCHED_AT_MS + RANK_WEEK_MS + 1_000,
        },
        [siteB]: { [VOTER_A]: LAUNCHED_AT_MS + 2 * RANK_WEEK_MS + 1_000 },
      },
      submissions: [],
    });
    await ready();

    const state = (await (await getState(store, VOTER_A)).json()) as {
      votes: Record<string, number>;
      weeklyVotes: Record<string, Record<string, number>>;
      votedUrls: string[];
    };

    expect(state.votes).toEqual({ [siteA]: 2, [siteB]: 1 });
    expect(state.weeklyVotes).toEqual({
      "0": { [siteA]: 1 },
      "1": { [siteA]: 1 },
      "2": { [siteB]: 1 },
    });
    expect(state.votedUrls).toEqual(expect.arrayContaining([siteA, siteB]));
  });

  it("returns the current week and its vote count when a vote is saved", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(LAUNCHED_AT_MS + 3 * RANK_WEEK_MS + 5_000);
    const { store, ready } = createStore();
    await ready();

    const response = await postJson(store, "/vote", {
      voterId: VOTER_A,
      siteUrl: "https://aidimedimebaby.video",
    });

    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      voted: true,
      votes: 1,
      week: 3,
      weekVotes: 1,
    });
    const state = (await (await getState(store, VOTER_A)).json()) as {
      weeklyVotes: Record<string, Record<string, number>>;
    };
    expect(state.weeklyVotes).toEqual({ "3": { "https://aidimedimebaby.video/": 1 } });
  });

  it("uses the same launch-based week boundaries as the app", async () => {
    vi.useFakeTimers();
    const { store, ready } = createStore();
    await ready();

    vi.setSystemTime(LAUNCHED_AT_MS + 5 * RANK_WEEK_MS - 1);
    const beforeBoundary = await postJson(store, "/vote", {
      voterId: VOTER_A,
      siteUrl: "https://aidimedimebaby.video",
    });
    await expect(beforeBoundary.json()).resolves.toMatchObject({ ok: true, week: 4 });

    vi.setSystemTime(LAUNCHED_AT_MS + 5 * RANK_WEEK_MS);
    const atBoundary = await postJson(store, "/vote", {
      voterId: VOTER_A,
      siteUrl: "https://krillion.me",
    });
    await expect(atBoundary.json()).resolves.toMatchObject({ ok: true, week: 5 });
  });

  it("keeps closed-week totals final when a visitor votes again in a later week", async () => {
    vi.useFakeTimers();
    const siteUrl = "https://aidimedimebaby.video/";
    vi.setSystemTime(LAUNCHED_AT_MS + 1_000);
    const { store, ready } = createStore();
    await ready();

    const firstVote = await postJson(store, "/vote", { voterId: VOTER_A, siteUrl });
    await expect(firstVote.json()).resolves.toMatchObject({
      ok: true,
      voted: true,
      votes: 1,
      week: 0,
      weekVotes: 1,
      weekVotedUrls: [siteUrl],
    });

    // Jump to week 2 with no request in between. The mutation itself must freeze week 0 first.
    vi.setSystemTime(LAUNCHED_AT_MS + 2 * RANK_WEEK_MS + 5_000);
    const secondVote = await postJson(store, "/vote", { voterId: VOTER_A, siteUrl });
    await expect(secondVote.json()).resolves.toMatchObject({
      ok: true,
      voted: true,
      votes: 1,
      week: 2,
      weekVotes: 1,
      weekVotedUrls: [siteUrl],
    });

    type VoteState = {
      votes: Record<string, number>;
      weeklyVotes: Record<string, Record<string, number>>;
      votedUrls: string[];
      weekVotedUrls: string[];
    };
    let state = (await (await getState(store, VOTER_A)).json()) as VoteState;
    expect(state.votes).toEqual({ [siteUrl]: 1 });
    expect(state.weeklyVotes).toEqual({
      "0": { [siteUrl]: 1 },
      "2": { [siteUrl]: 1 },
    });
    expect(state.weekVotedUrls).toEqual([siteUrl]);
    expect(state.votedUrls).toEqual([siteUrl]);

    // Removing the open-week vote must leave the closed week alone.
    const unvote = await postJson(store, "/vote", { voterId: VOTER_A, siteUrl });
    await expect(unvote.json()).resolves.toMatchObject({
      ok: true,
      voted: false,
      votes: 0,
      week: 2,
      weekVotes: 0,
      weekVotedUrls: [],
    });

    state = (await (await getState(store, VOTER_A)).json()) as VoteState;
    expect(state.votes).toEqual({});
    expect(state.weeklyVotes).toEqual({ "0": { [siteUrl]: 1 } });
    expect(state.weekVotedUrls).toEqual([]);
    expect(state.votedUrls).toEqual([]);
  });

  it("keeps existing boolean votes and places them in the current week", async () => {
    vi.useFakeTimers();
    const now = LAUNCHED_AT_MS + 5 * RANK_WEEK_MS + 10_000;
    vi.setSystemTime(now);
    const siteUrl = "https://aidimedimebaby.video/";
    const { store, ready, data } = createStore({
      votes: { [siteUrl]: { [VOTER_A]: true } },
      submissions: [],
    });
    await ready();

    const state = (await (await getState(store, VOTER_A)).json()) as {
      votes: Record<string, number>;
      weeklyVotes: Record<string, Record<string, number>>;
    };
    expect(state.votes).toEqual({ [siteUrl]: 1 });
    expect(state.weeklyVotes).toEqual({ "5": { [siteUrl]: 1 } });

    const persisted = data.get("state") as {
      votes: Record<string, Record<string, unknown>>;
    };
    expect(persisted.votes[siteUrl]?.[VOTER_A]).toBe(now);
  });

  it("shares one vote total across voters and tracks each voter's own votes", async () => {
    const { store, ready } = createStore();
    await ready();

    const voteA = await postJson(store, "/vote", {
      voterId: VOTER_A,
      siteUrl: "https://aidimedimebaby.video",
    });
    expect(voteA.status).toBe(200);
    await expect(voteA.json()).resolves.toMatchObject({ ok: true, voted: true, votes: 1 });

    const stateAfterA = await (await getState(store, VOTER_A)).json();
    expect(stateAfterA).toMatchObject({
      votes: { "https://aidimedimebaby.video/": 1 },
      votedUrls: ["https://aidimedimebaby.video/"],
    });

    const stateForB = await (await getState(store, VOTER_B)).json();
    expect(stateForB).toMatchObject({
      votes: { "https://aidimedimebaby.video/": 1 },
      votedUrls: [],
    });

    const voteB = await postJson(store, "/vote", {
      voterId: VOTER_B,
      siteUrl: "https://aidimedimebaby.video",
    });
    await expect(voteB.json()).resolves.toMatchObject({ voted: true, votes: 2 });

    const unvoteA = await postJson(store, "/vote", {
      voterId: VOTER_A,
      siteUrl: "https://aidimedimebaby.video",
    });
    await expect(unvoteA.json()).resolves.toMatchObject({ voted: false, votes: 1 });

    const finalStateA = await (await getState(store, VOTER_A)).json();
    expect(finalStateA).toMatchObject({
      votes: { "https://aidimedimebaby.video/": 1 },
      votedUrls: [],
    });
    const finalStateB = await (await getState(store, VOTER_B)).json();
    expect(finalStateB.votedUrls).toEqual(["https://aidimedimebaby.video/"]);
  });

  it("rejects invalid voter ids and empty votes", async () => {
    const { store, ready } = createStore();
    await ready();

    const missingVoter = await store.fetch(new Request("https://worker.test/state"));
    expect(missingVoter.status).toBe(400);
    await expect(missingVoter.json()).resolves.toEqual({ error: "invalid_voter" });

    const badVote = await postJson(store, "/vote", {
      voterId: "not-a-voter",
      siteUrl: "https://example.com/",
    });
    expect(badVote.status).toBe(400);
    await expect(badVote.json()).resolves.toEqual({ error: "invalid_voter" });
  });

  it("requires votes for other sites before a submission can be published", async () => {
    const { store, ready } = createStore();
    await ready();

    const body = {
      voterId: VOTER_A,
      name: "Summer Quiz Club",
      url: "https://summer-quiz.example",
      description: DESCRIPTION,
      category: "quizzes",
      ...SUBMIT_FIELDS,
    };

    const blocked = await postJson(store, "/submit", body);
    expect(blocked.status).toBe(403);
    await expect(blocked.json()).resolves.toEqual({
      error: "vote_required",
      required: 3,
      votes: 0,
    });

    await castVotes(store, VOTER_A, SUPPORT_URLS.slice(0, 2));
    const stillBlocked = await postJson(store, "/submit", body);
    expect(stillBlocked.status).toBe(403);
    await expect(stillBlocked.json()).resolves.toEqual({
      error: "vote_required",
      required: 3,
      votes: 2,
    });

    await castVotes(store, VOTER_A, SUPPORT_URLS.slice(2));
    const published = await postJson(store, "/submit", body);
    expect(published.status).toBe(201);
    const publishedBody = (await published.json()) as {
      ok: boolean;
      submission: {
        name: string;
        category: string;
        maker: string;
        pricing: string;
        tags: string[];
      };
    };
    expect(publishedBody.ok).toBe(true);
    expect(publishedBody.submission).toMatchObject({
      name: "Summer Quiz Club",
      category: "quizzes",
      maker: "Maya Chen",
      pricing: "free",
      tags: ["game", "daily"],
    });
  });

  it("stores submissions for every visitor, keeps email private, and records who added them", async () => {
    const { store, ready } = createStore();
    await ready();
    await castVotes(store, VOTER_A, SUPPORT_URLS);

    const created = await postJson(store, "/submit", {
      voterId: VOTER_A,
      name: "  Milk and Cookies  ",
      url: "https://milk-and-cookies.example",
      description: DESCRIPTION,
      category: "design",
      makerUrl: "https://maya.example/work",
      language: "Spanish",
      launchYear: 2024,
      ...SUBMIT_FIELDS,
    });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      ok: boolean;
      submission: {
        id: string;
        name: string;
        url: string;
        category: string;
        maker: string;
        pricing: string;
        tags: string[];
      };
    };
    expect(createdBody.ok).toBe(true);
    expect(createdBody.submission).toMatchObject({
      name: "Milk and Cookies",
      url: "https://milk-and-cookies.example/",
      category: "design",
      maker: "Maya Chen",
      makerUrl: "https://maya.example/work",
      language: "Spanish",
      launchYear: 2024,
      pricing: "free",
      tags: ["game", "daily"],
    });
    expect(JSON.stringify(createdBody)).not.toContain("maya@example.com");

    const stateA = await (await getState(store, VOTER_A)).json();
    expect(stateA.submissions.map((item: { name: string }) => item.name)).toEqual([
      "Milk and Cookies",
    ]);
    expect(stateA.submissions[0]).toMatchObject({
      maker: "Maya Chen",
      makerUrl: "https://maya.example/work",
      language: "Spanish",
      launchYear: 2024,
      pricing: "free",
    });
    expect(JSON.stringify(stateA)).not.toContain("maya@example.com");
    expect(stateA.mySubmissionIds).toEqual([createdBody.submission.id]);

    const stateB = await (await getState(store, VOTER_B)).json();
    expect(stateB.submissions).toHaveLength(1);
    expect(stateB.mySubmissionIds).toEqual([]);
  });

  it("blocks duplicate submissions across visitors and rejects bad details", async () => {
    const { store, ready } = createStore();
    await ready();
    await castVotes(store, VOTER_A, SUPPORT_URLS);

    const first = await postJson(store, "/submit", {
      voterId: VOTER_A,
      name: "Milk and Cookies",
      url: "https://milk-and-cookies.example",
      description: DESCRIPTION,
      category: "design",
      ...SUBMIT_FIELDS,
    });
    expect(first.status).toBe(201);

    const duplicate = await postJson(store, "/submit", {
      voterId: VOTER_B,
      name: "Another Name",
      url: "https://www.milk-and-cookies.example/?utm_source=test",
      description: DESCRIPTION,
      category: "design",
      ...SUBMIT_FIELDS,
    });
    expect(duplicate.status).toBe(409);
    await expect(duplicate.json()).resolves.toEqual({
      error: "duplicate",
      name: "Milk and Cookies",
    });

    const badCategory = await postJson(store, "/submit", {
      voterId: VOTER_B,
      name: "Other Site",
      url: "https://other.example",
      description: DESCRIPTION,
      category: "not-a-category",
      ...SUBMIT_FIELDS,
    });
    expect(badCategory.status).toBe(400);
    await expect(badCategory.json()).resolves.toEqual({ error: "invalid_category" });

    const shortDescription = await postJson(store, "/submit", {
      voterId: VOTER_B,
      name: "Other Site",
      url: "https://other.example",
      description: "Too short",
      category: "design",
      ...SUBMIT_FIELDS,
    });
    expect(shortDescription.status).toBe(400);
    await expect(shortDescription.json()).resolves.toEqual({ error: "invalid_description" });

    for (const description of [
      "A cool free site for cool free things.",
      "THIS IS AN AMAZING WEBSITE FOR EVERYONE.",
      "Example example example example example example.",
      "Insert your description here for this site.",
      "Fun schopl wprk d f t t be co. Fbf f iid iir",
      "asdf asdf qwer zxcv bnm",
      "qwerty uiop lkjh fghj vbnm",
      "jjjj kkkk llll mmmm nnnn",
    ]) {
      const lowQuality = await postJson(store, "/submit", {
        voterId: VOTER_B,
        name: "Other Site",
        url: "https://other.example",
        description,
        category: "design",
        ...SUBMIT_FIELDS,
      });
      expect(lowQuality.status).toBe(400);
      await expect(lowQuality.json()).resolves.toEqual({ error: "invalid_description" });
    }
  });

  it("stores multiple categories for a submission and returns them in shared state", async () => {
    const { store, ready } = createStore();
    await ready();
    await castVotes(store, VOTER_A, SUPPORT_URLS);

    const created = await postJson(store, "/submit", {
      voterId: VOTER_A,
      name: "Multi Corner",
      url: "https://multi-corner.example",
      description: DESCRIPTION,
      category: "design",
      categories: ["design", "community", "productivity"],
      ...SUBMIT_FIELDS,
    });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      ok: boolean;
      submission: { category: string; categories: string[] };
    };
    expect(createdBody.submission).toMatchObject({
      category: "design",
      categories: ["design", "community", "productivity"],
    });

    const state = await (await getState(store, VOTER_A)).json();
    expect(state.submissions[0]).toMatchObject({
      category: "design",
      categories: ["design", "community", "productivity"],
    });

    const tooMany = await postJson(store, "/submit", {
      voterId: VOTER_A,
      name: "Too Many Corners",
      url: "https://too-many.example",
      description: DESCRIPTION,
      categories: ["design", "community", "productivity", "games"],
      ...SUBMIT_FIELDS,
    });
    expect(tooMany.status).toBe(400);
    await expect(tooMany.json()).resolves.toEqual({ error: "invalid_category" });
  });

  it("validates the extra fields: maker, email, pricing and tags", async () => {
    const { store, ready } = createStore();
    await ready();
    await castVotes(store, VOTER_A, SUPPORT_URLS);

    const base = {
      voterId: VOTER_A,
      name: "Field Notes",
      url: "https://field-notes.example",
      description: DESCRIPTION,
      category: "community",
      ...SUBMIT_FIELDS,
    };

    const cases: { body: Record<string, unknown>; error: string }[] = [
      { body: { ...base, maker: "A" }, error: "invalid_maker" },
      { body: { ...base, makerUrl: "javascript:alert(1)" }, error: "invalid_maker_url" },
      { body: { ...base, language: "Klingon" }, error: "invalid_language" },
      { body: { ...base, launchYear: 1980 }, error: "invalid_launch_year" },
      { body: { ...base, launchYear: "soon" }, error: "invalid_launch_year" },
      { body: { ...base, email: "not-an-email" }, error: "invalid_email" },
      { body: { ...base, pricing: "gold" }, error: "invalid_pricing" },
      { body: { ...base, tags: ["only-one"] }, error: "invalid_tags" },
      { body: { ...base, tags: ["ok", "x"] }, error: "invalid_tags" },
    ];

    for (const testCase of cases) {
      const response = await postJson(store, "/submit", testCase.body);
      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({ error: testCase.error });
    }
  });
});
