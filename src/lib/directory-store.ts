import { useMemo, useSyncExternalStore } from "react";
import type { DirectorySite, VoteMap } from "@/data/rank";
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
  votedUrls: [],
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

  const submissions = Array.isArray(record["submissions"])
    ? cleanSubmissions(record["submissions"])
    : [];
  const submissionIds = new Set(submissions.map((submission) => submission.id));
  const mySubmissionIds = uniqueStrings(record["mySubmissionIds"], 1000).filter((id) =>
    submissionIds.has(id),
  );

  return {
    votes,
    votedUrls: uniqueStrings(record["votedUrls"], MAX_VOTES_PER_VOTER),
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

/** Toggle this visitor's vote and return the saved shared total. */
export async function toggleVote(siteUrl: string): Promise<ToggleVoteResult> {
  const before = currentState;
  if (before.status === "loading") {
    return { ok: false, error: "Voting is still loading. Try again in a moment." };
  }

  const wasVoted = before.votedUrls.includes(siteUrl);
  const previousCount = before.votes[siteUrl] ?? 0;
  const nextVoted = !wasVoted;
  const optimisticCount = Math.max(0, previousCount + (nextVoted ? 1 : -1));

  const withSite = (base: DirectoryState, voted: boolean, count: number): DirectoryState => {
    const votedUrls = voted
      ? Array.from(new Set([...base.votedUrls, siteUrl]))
      : base.votedUrls.filter((url) => url !== siteUrl);
    const votes = { ...base.votes };
    if (count > 0) votes[siteUrl] = count;
    else delete votes[siteUrl];
    return { ...base, votedUrls, votes };
  };

  setState(withSite(before, nextVoted, optimisticCount));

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
    setState(withSite(currentState, voted, votes));

    return { ok: true, voted, votes };
  } catch (error) {
    setState(withSite(currentState, wasVoted, previousCount));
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
  const data: DirectoryData = { ...EMPTY_DATA, ...(options.data ?? {}) };
  currentState = autoLoad
    ? { ...LOADING_STATE, ...data, status: "loading", error: null }
    : { status: "ready", ...data, error: null };
  notify();
}

/** Test-only helper: set a loaded snapshot without network calls. */
export function setDirectoryForTests(data: Partial<DirectoryData>) {
  autoLoad = false;
  loaded = true;
  currentState = { ...currentState, ...data, status: "ready", error: null };
  notify();
}
