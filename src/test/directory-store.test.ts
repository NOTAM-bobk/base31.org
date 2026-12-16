import { beforeEach, describe, expect, it } from "vitest";
import { getBaseVotes, RANK_SEED_URLS, rankSites } from "@/data/rank";
import { sites } from "@/data/sites";
import {
  addSubmission,
  findListedSite,
  resetDirectoryStoreForTests,
  toggleVote,
} from "@/lib/directory-store";
import { canonicalUrlKey, normalizeSubmissionUrl, titleFromHost } from "@/lib/site-url";

const validDescription = "A calm corner for small experiments and useful tools.";

beforeEach(() => {
  resetDirectoryStoreForTests();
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
  it("saves a submission and makes it available to the directory", () => {
    const result = addSubmission({
      name: "Example Corner",
      url: "example.com",
      description: validDescription,
      category: "design",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.submission.url).toBe("https://example.com/");
    expect(result.submission.category).toBe("design");

    const stored = JSON.parse(window.localStorage.getItem("newbase.directory.v1") ?? "{}") as {
      submissions?: { name: string }[];
    };
    expect(stored.submissions?.[0]?.name).toBe("Example Corner");
    expect(
      findListedSite("https://www.example.com/?utm_source=test", [result.submission])?.name,
    ).toBe("Example Corner");
  });

  it("blocks duplicates of built-in sites and submissions", () => {
    expect(findListedSite("https://www.crokocat.com/game/dustbot", [])?.name).toBe("Dust Bot");

    const first = addSubmission({
      name: "Example Corner",
      url: "https://example.com",
      description: validDescription,
      category: "design",
    });
    expect(first.ok).toBe(true);

    const duplicate = addSubmission({
      name: "Another Name",
      url: "https://www.example.com/",
      description: validDescription,
      category: "design",
    });
    expect(duplicate).toEqual({ ok: false, error: "Example Corner is already on Newbase." });
  });

  it("rejects invalid details", () => {
    expect(
      addSubmission({
        name: "A",
        url: "https://example.com",
        description: validDescription,
        category: "design",
      }),
    ).toMatchObject({ ok: false });
    expect(
      addSubmission({
        name: "Example",
        url: "https://example.com",
        description: "Too short",
        category: "design",
      }),
    ).toMatchObject({ ok: false });
  });

  it("toggles one vote per site", () => {
    expect(toggleVote("https://example.com/")).toBe(true);
    expect(toggleVote("https://example.com/")).toBe(false);
  });
});

describe("leaderboard data", () => {
  it("uses real sites for every seeded score", () => {
    const urls = new Set(sites.map((site) => site.url));
    for (const url of RANK_SEED_URLS) expect(urls.has(url)).toBe(true);
  });

  it("keeps a submitted site at zero votes until it is voted for", () => {
    const submitted = {
      name: "Example Corner",
      url: "https://example.com/",
      description: validDescription,
      category: "design" as const,
      isUserSubmitted: true,
    };
    expect(getBaseVotes(submitted)).toBe(0);
    const ranked = rankSites([...sites, submitted], [submitted.url]);
    expect(ranked.find((entry) => entry.site.url === submitted.url)?.votes).toBe(1);
  });
});
