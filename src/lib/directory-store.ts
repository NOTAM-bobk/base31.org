import { useMemo, useSyncExternalStore } from "react";
import type { DirectorySite, VoteMap, WeeklyVoteMap } from "@/data/rank";
import { sites } from "@/data/sites";
import type { DirectoryData, NewSubmissionInput, UserSubmission } from "@/lib/directory-types";
import {
  cleanSubmissions,
  findListedSite,
  MAX_SUBMISSIONS,
  MAX_VOTES_PER_VOTER,
  parseUserSubmission,
  validateSubmissionInput,
} from "@/lib/directory-validation";
import { rankWeekIndexAt, selectWeekVotes } from "@/lib/rank-weeks";
import { canonicalUrlKey } from "@/lib/site-url";
import {
  countSupportVotes,
  VOTES_REQUIRED_BEFORE_SUBMIT,
  voteGateMessage,
} from "@/lib/submission-fields";

export type { NewSubmissionInput, UserSubmission } from "@/lib/directory-types";
export { findListedSite } from "@/lib/directory-validation";

export type DirectoryStatus = "loading" | "ready" | "error";

export type DirectoryState = DirectoryData & {
  status: DirectoryStatus;
  error: string | null;
};

export type ToggleVoteResult =
  { ok: true; voted: boolean; votes: number } | { ok: false; error: string };

export type AddSubmissionResult =
  { ok: true; submission: UserSubmission; base31Published: boolean } | { ok: false; error: string };

const EMPTY_DATA: DirectoryData = {
  votes: {},
  weeklyVotes: {},
  votedUrls: [],
  weekVotedUrls: [],
  submissions: [],
  mySubmissionIds: [],
};

const LOADING_STATE: DirectoryState = {
  status: "loading",
  ...EMPTY_DATA,
  error: null,
};

const BUILT_IN_KEYS = new Set(sites.map((site) => canonicalUrlKey(site.url)));

let currentState: DirectoryState = LOADING_STATE;
let loaded = false;
let autoLoad = true;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function setState(next: DirectoryState) {
  currentState = next;
  notify();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readError(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined;
  return typeof value["error"] === "string" ? value["error"] : undefined;
}

function uniqueStrings(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string" || !item || seen.has(item)) continue;
    seen.add(item);
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}

function parseWeeklyVotes(value: unknown): WeeklyVoteMap {
  const weeklyVotes: WeeklyVoteMap = {};
  if (!isRecord(value)) return weeklyVotes;
  for (const [rawWeek, rawTotals] of Object.entries(value)) {
    const week = Number(rawWeek);
    if (!Number.isInteger(week) || week < 0 || !isRecord(rawTotals)) continue;
    const totals: VoteMap = {};
    for (const [url, count] of Object.entries(rawTotals)) {
      if (typeof count === "number" && Number.isFinite(count) && count > 0) {
        totals[url] = Math.floor(count);
      }
    }
    if (Object.keys(totals).length > 0) weeklyVotes[week] = totals;
  }
  return weeklyVotes;
}

function parseDirectoryData(value: unknown): DirectoryData {
  const record = isRecord(value) ? value : {};
  const votes: VoteMap = {};
  const rawVotes = record["votes"];
  if (isRecord(rawVotes)) {
    for (const [url, count] of Object.entries(rawVotes)) {
      if (typeof count === "number" && Number.isFinite(count) && count > 0) {
        votes[url] = Math.floor(count);
      }
    }
  }
  const weeklyVotes = parseWeeklyVotes(record["weeklyVotes"]);

  const submissions = Array.isArray(record["submissions"])
    ? cleanSubmissions(record["submissions"])
    : [];
  const submissionIds = new Set(submissions.map((submission) => submission.id));
  const mySubmissionIds = uniqueStrings(record["mySubmissionIds"], 1000).filter((id) =>
    submissionIds.has(id),
  );

  const votedUrls = uniqueStrings(record["votedUrls"], MAX_VOTES_PER_VOTER);
  const rawWeekVoted = record["weekVotedUrls"];
  const weekVotedUrls = uniqueStrings(
    Array.isArray(rawWeekVoted) ? rawWeekVoted : votedUrls,
    MAX_VOTES_PER_VOTER,
  );

  return {
    votes,
    weeklyVotes,
    votedUrls,
    weekVotedUrls,
    submissions,
    mySubmissionIds,
  };
}

async function loadDirectory(options: { force?: boolean } = {}): Promise<void> {
  if (!autoLoad) return;
  if (loaded && !options.force) return;
  if (inFlight) return inFlight;

  if (options.force) {
    setState({ ...currentState, status: "loading", error: null });
  }

  inFlight = (async () => {
    try {
      const response = await fetch("/api/directory", {
        headers: { accept: "application/json" },
        cache: "no-store",
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(readError(body) ?? "Live votes are unavailable right now.");
      }
      const data = parseDirectoryData(body);
      loaded = true;
      setState({ status: "ready", ...data, error: null });
    } catch (error) {
      loaded = true;
      setState({
        ...currentState,
        status: "error",
        error: error instanceof Error ? error.message : "Live votes are unavailable right now.",
      });
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded && autoLoad) void loadDirectory();
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): DirectoryState {
  return currentState;
}

function getServerSnapshot(): DirectoryState {
  return LOADING_STATE;
}

export function useDirectory(): DirectoryState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Built-in sites plus every visitor's submitted sites, newest submission first. */
export function useAllSites(): DirectorySite[] {
  const { submissions, mySubmissionIds } = useDirectory();
  return useMemo<DirectorySite[]>(() => {
    const mine = new Set(mySubmissionIds);
    const seen = new Set(BUILT_IN_KEYS);
    const submittedSites: DirectorySite[] = [];
    for (const submission of submissions) {
      const key = canonicalUrlKey(submission.url);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      submittedSites.push({
        name: submission.name,
        url: submission.url,
        description: submission.description,
        category: submission.category,
        categories: submission.categories,
        submittedAt: submission.createdAt,
        isUserSubmitted: true,
        submissionId: submission.id,
        isMine: mine.has(submission.id),
        ...(submission.maker ? { maker: submission.maker } : {}),
        ...(submission.makerUrl ? { makerUrl: submission.makerUrl } : {}),
        ...(submission.language ? { language: submission.language } : {}),
        ...(submission.launchYear !== undefined ? { launchYear: submission.launchYear } : {}),
        ...(submission.pricing ? { pricing: submission.pricing } : {}),
        ...(submission.tags && submission.tags.length > 0 ? { tags: submission.tags } : {}),
      });
    }
    return [...submittedSites, ...sites];
  }, [submissions, mySubmissionIds]);
}

export function getDirectoryState(): DirectoryState {
  return currentState;
}

export async function retryDirectory(): Promise<void> {
  await loadDirectory({ force: true });
}

/** Toggle this visitor's vote for the open week and return the saved shared total. */
export async function toggleVote(siteUrl: string): Promise<ToggleVoteResult> {
  const before = currentState;
  if (before.status === "loading") {
    return { ok: false, error: "Voting is still loading. Try again in a moment." };
  }

  const wasVotedThisWeek = before.weekVotedUrls.includes(siteUrl);
  const wasVotedEver = before.votedUrls.includes(siteUrl);
  const previousCount = before.votes[siteUrl] ?? 0;
  const nextVoted = !wasVotedThisWeek;
  // Voting again for a site supported in a closed week keeps the active total
  // the same. Only the open-week count rises.
  const optimisticCount = nextVoted
    ? previousCount + (wasVotedEver ? 0 : 1)
    : Math.max(0, previousCount - 1);
  const currentWeek = rankWeekIndexAt(Date.now());
  const beforeWeekVotes = selectWeekVotes(
    before.weeklyVotes,
    before.votes,
    currentWeek,
    currentWeek,
  );
  const optimisticWeekCount = Math.max(0, (beforeWeekVotes[siteUrl] ?? 0) + (nextVoted ? 1 : -1));

  const withSite = (
    base: DirectoryState,
    voted: boolean,
    votedEver: boolean,
    count: number,
  ): DirectoryState => {
    const votedUrls = votedEver
      ? Array.from(new Set([...base.votedUrls, siteUrl]))
      : base.votedUrls.filter((url) => url !== siteUrl);
    const weekVotedUrls = voted
      ? Array.from(new Set([...base.weekVotedUrls, siteUrl]))
      : base.weekVotedUrls.filter((url) => url !== siteUrl);
    const votes = { ...base.votes };
    if (count > 0) votes[siteUrl] = count;
    else delete votes[siteUrl];
    return { ...base, votedUrls, weekVotedUrls, votes };
  };

  const replaceWeekCount = (
    weeklyVotes: WeeklyVoteMap,
    week: number,
    baseWeekVotes: VoteMap,
    count: number,
  ): WeeklyVoteMap => {
    const nextWeekVotes = { ...baseWeekVotes };
    if (count > 0) nextWeekVotes[siteUrl] = count;
    else delete nextWeekVotes[siteUrl];
    const nextWeeklyVotes = { ...weeklyVotes };
    if (Object.keys(nextWeekVotes).length > 0) nextWeeklyVotes[week] = nextWeekVotes;
    else delete nextWeeklyVotes[week];
    return nextWeeklyVotes;
  };

  setState({
    ...withSite(before, nextVoted, nextVoted, optimisticCount),
    weeklyVotes: replaceWeekCount(
      before.weeklyVotes,
      currentWeek,
      beforeWeekVotes,
      optimisticWeekCount,
    ),
  });

  try {
    const response = await fetch("/api/directory", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ action: "toggle-vote", url: siteUrl }),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(body) || body["ok"] !== true) {
      throw new Error(readError(body) ?? "Could not save your vote. Try again.");
    }

    const voted = Boolean(body["voted"]);
    const rawVotes = body["votes"];
    const votes =
      typeof rawVotes === "number" && Number.isFinite(rawVotes)
        ? Math.max(0, Math.floor(rawVotes))
        : optimisticCount;

    // Keep this visitor's voted URLs in app URL form; the backend may normalize URLs.
    let nextState = withSite(currentState, voted, voted, votes);
    const rawWeek = body["week"];
    const rawWeekVotes = body["weekVotes"];
    if (
      typeof rawWeek === "number" &&
      Number.isInteger(rawWeek) &&
      rawWeek >= 0 &&
      typeof rawWeekVotes === "number" &&
      Number.isFinite(rawWeekVotes)
    ) {
      const baseWeekVotes =
        rawWeek === currentWeek
          ? selectWeekVotes(currentState.weeklyVotes, currentState.votes, rawWeek, currentWeek)
          : (currentState.weeklyVotes[rawWeek] ?? {});
      let weeklyVotes = replaceWeekCount(
        currentState.weeklyVotes,
        rawWeek,
        baseWeekVotes,
        Math.max(0, Math.floor(rawWeekVotes)),
      );
      if (rawWeek !== currentWeek) {
        // A week boundary passed while the vote was in flight. Undo the optimistic count.
        weeklyVotes = { ...weeklyVotes };
        const beforeWeek = before.weeklyVotes[currentWeek];
        if (beforeWeek) weeklyVotes[currentWeek] = beforeWeek;
        else delete weeklyVotes[currentWeek];
      }
      nextState = { ...nextState, weeklyVotes };
    }
    setState(nextState);

    return { ok: true, voted, votes };
  } catch (error) {
    const rolledBack = withSite(currentState, wasVotedThisWeek, wasVotedEver, previousCount);
    const weeklyVotes = { ...currentState.weeklyVotes };
    const beforeWeek = before.weeklyVotes[currentWeek];
    if (beforeWeek) weeklyVotes[currentWeek] = beforeWeek;
    else delete weeklyVotes[currentWeek];
    setState({ ...rolledBack, weeklyVotes });
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not save your vote. Try again.",
    };
  }
}

export async function addSubmission(input: NewSubmissionInput): Promise<AddSubmissionResult> {
  const validation = validateSubmissionInput(input);
  if (!validation.ok) return validation;

  const duplicate = findListedSite(validation.value.url, currentState.submissions);
  if (duplicate) {
    return { ok: false, error: `${duplicate.name} is already on base31.org.` };
  }

  if (
    countSupportVotes(currentState.votedUrls, validation.value.url) < VOTES_REQUIRED_BEFORE_SUBMIT
  ) {
    return { ok: false, error: voteGateMessage() };
  }

  try {
    const response = await fetch("/api/directory", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ action: "submit", ...validation.value }),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(body) || body["ok"] !== true) {
      throw new Error(readError(body) ?? "Could not publish your site. Try again.");
    }

    const submission = parseUserSubmission(body["submission"]);
    if (!submission) throw new Error("Could not publish your site. Try again.");

    const key = canonicalUrlKey(submission.url);
    const existing = currentState.submissions.filter(
      (entry) => entry.id !== submission.id && canonicalUrlKey(entry.url) !== key,
    );
    const submissions = [submission, ...existing].slice(0, MAX_SUBMISSIONS);
    const mySubmissionIds = Array.from(new Set([submission.id, ...currentState.mySubmissionIds]));

    setState({
      ...currentState,
      status: "ready",
      error: null,
      submissions,
      mySubmissionIds,
    });

    return { ok: true, submission, base31Published: body["base31Published"] === true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not publish your site. Try again.",
    };
  }
}

/** Test-only helper: reset the in-memory snapshot. By default tests start loaded and empty. */
export function resetDirectoryStoreForTests(
  options: { autoLoad?: boolean; data?: Partial<DirectoryData> } = {},
) {
  autoLoad = options.autoLoad ?? false;
  inFlight = null;
  loaded = !autoLoad;
  const provided = options.data ?? {};
  const data: DirectoryData = {
    ...EMPTY_DATA,
    ...provided,
    weekVotedUrls: provided.weekVotedUrls ?? provided.votedUrls ?? [],
  };
  currentState = autoLoad
    ? { ...LOADING_STATE, ...data, status: "loading", error: null }
    : { status: "ready", ...data, error: null };
  notify();
}

/** Test-only helper: set a loaded snapshot without network calls. */
export function setDirectoryForTests(data: Partial<DirectoryData>) {
  autoLoad = false;
  loaded = true;
  const next: Partial<DirectoryData> = { ...data };
  if (next.weekVotedUrls === undefined && next.votedUrls !== undefined) {
    next.weekVotedUrls = next.votedUrls;
  }
  currentState = { ...currentState, ...next, status: "ready", error: null };
  notify();
}
