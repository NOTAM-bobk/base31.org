// @vitest-environment node
import { describe, expect, it } from "vitest";
import { DirectoryStore } from "../../worker/directory-api.js";

const VOTER_A = "11111111-1111-4111-8111-111111111111";
const VOTER_B = "22222222-2222-4222-8222-222222222222";
const DESCRIPTION = "A small game about a dusty robot and its many hats.";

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

describe("DirectoryStore worker", () => {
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

  it("stores submissions for every visitor and records who added them", async () => {
    const { store, ready } = createStore();
    await ready();

    const created = await postJson(store, "/submit", {
      voterId: VOTER_A,
      name: "  Milk and Cookies  ",
      url: "https://milk-and-cookies.example",
      description: DESCRIPTION,
      category: "design",
    });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      ok: boolean;
      submission: { id: string; name: string; url: string; category: string };
    };
    expect(createdBody.ok).toBe(true);
    expect(createdBody.submission).toMatchObject({
      name: "Milk and Cookies",
      url: "https://milk-and-cookies.example/",
      category: "design",
    });

    const stateA = await (await getState(store, VOTER_A)).json();
    expect(stateA.submissions.map((item: { name: string }) => item.name)).toEqual([
      "Milk and Cookies",
    ]);
    expect(stateA.mySubmissionIds).toEqual([createdBody.submission.id]);

    const stateB = await (await getState(store, VOTER_B)).json();
    expect(stateB.submissions).toHaveLength(1);
    expect(stateB.mySubmissionIds).toEqual([]);
  });

  it("blocks duplicate submissions across visitors and rejects bad details", async () => {
    const { store, ready } = createStore();
    await ready();

    const first = await postJson(store, "/submit", {
      voterId: VOTER_A,
      name: "Milk and Cookies",
      url: "https://milk-and-cookies.example",
      description: DESCRIPTION,
      category: "design",
    });
    expect(first.status).toBe(201);

    const duplicate = await postJson(store, "/submit", {
      voterId: VOTER_B,
      name: "Another Name",
      url: "https://www.milk-and-cookies.example/?utm_source=test",
      description: DESCRIPTION,
      category: "design",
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
    });
    expect(badCategory.status).toBe(400);
    await expect(badCategory.json()).resolves.toEqual({ error: "invalid_category" });

    const shortDescription = await postJson(store, "/submit", {
      voterId: VOTER_B,
      name: "Other Site",
      url: "https://other.example",
      description: "Too short",
      category: "design",
    });
    expect(shortDescription.status).toBe(400);
    await expect(shortDescription.json()).resolves.toEqual({ error: "invalid_description" });
  });
});
