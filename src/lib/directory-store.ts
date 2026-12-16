import { useMemo, useSyncExternalStore } from "react";
import { getCategory, type CategorySlug } from "@/data/categories";
import type { DirectorySite } from "@/data/rank";
import { sites } from "@/data/sites";
import {
  canonicalUrlKey,
  normalizeSubmissionUrl,
  SITE_DESCRIPTION_MAX,
  SITE_DESCRIPTION_MIN,
  SITE_NAME_MAX,
  SITE_NAME_MIN,
} from "@/lib/site-url";

export type UserSubmission = {
  id: string;
  name: string;
  url: string;
  description: string;
  category: CategorySlug;
  createdAt: number;
};

export type NewSubmissionInput = {
  name: string;
  url: string;
  description: string;
  category: CategorySlug;
};

export type DirectoryState = {
  /** URLs the visitor voted for. One entry per site, toggled on and off. */
  votedUrls: string[];
  /** Sites added from the submit flow, newest first. */
  submissions: UserSubmission[];
};

export type AddSubmissionResult =
  { ok: true; submission: UserSubmission } | { ok: false; error: string };

const STORAGE_KEY = "newbase.directory.v1";
const MAX_SUBMISSIONS = 20;
const MAX_VOTES = 500;

const SERVER_STATE: DirectoryState = { votedUrls: [], submissions: [] };
const BUILT_IN_URLS = sites.map((site) => ({ name: site.name, url: site.url }));
const BUILT_IN_KEYS = new Set(sites.map((site) => canonicalUrlKey(site.url)));

function emptyState(): DirectoryState {
  return { votedUrls: [], submissions: [] };
}

function parseSubmission(value: unknown): UserSubmission | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record["url"] !== "string") return null;

  const normalized = normalizeSubmissionUrl(record["url"]);
  if (!normalized.ok) return null;

  const category =
    typeof record["category"] === "string" ? getCategory(record["category"]) : undefined;
  if (!category) return null;

  const name =
    typeof record["name"] === "string" ? record["name"].trim().slice(0, SITE_NAME_MAX) : "";
  const description =
    typeof record["description"] === "string"
      ? record["description"].trim().slice(0, SITE_DESCRIPTION_MAX)
      : "";
  if (name.length < SITE_NAME_MIN || description.length < SITE_DESCRIPTION_MIN) return null;

  const rawCreatedAt = record["createdAt"];
  const createdAt =
    typeof rawCreatedAt === "number" && Number.isFinite(rawCreatedAt) ? rawCreatedAt : Date.now();

  return {
    id: canonicalUrlKey(normalized.url),
    name,
    url: normalized.url,
    description,
    category: category.slug,
    createdAt,
  };
}

function parseState(raw: string | null): DirectoryState {
  if (!raw) return emptyState();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return emptyState();
    const record = parsed as Record<string, unknown>;

    const rawVotes = record["votedUrls"];
    const votedUrls = Array.isArray(rawVotes)
      ? Array.from(
          new Set(
            rawVotes.filter(
              (value): value is string => typeof value === "string" && value.length > 0,
            ),
          ),
        ).slice(0, MAX_VOTES)
      : [];

    const submissions: UserSubmission[] = [];
    const seen = new Set(BUILT_IN_KEYS);
    const rawSubmissions = record["submissions"];
    if (Array.isArray(rawSubmissions)) {
      for (const item of rawSubmissions) {
        const submission = parseSubmission(item);
        if (!submission) continue;
        const key = canonicalUrlKey(submission.url);
        if (seen.has(key)) continue;
        seen.add(key);
        submissions.push(submission);
        if (submissions.length >= MAX_SUBMISSIONS) break;
      }
    }

    return { votedUrls, submissions };
  } catch {
    return emptyState();
  }
}

let currentState: DirectoryState = SERVER_STATE;
let loaded = false;
let storageBound = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function readFromStorage() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    currentState = parseState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    currentState = SERVER_STATE;
  }
}

function saveState(next: DirectoryState) {
  currentState = next;
  loaded = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked or full. The in-memory state still works for this tab.
    }
  }
  notify();
}

function handleStorageEvent(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  loaded = true;
  currentState = event.key === null ? emptyState() : parseState(event.newValue);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!storageBound && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
    storageBound = true;
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): DirectoryState {
  readFromStorage();
  return currentState;
}

function getServerSnapshot(): DirectoryState {
  return SERVER_STATE;
}

export function useDirectory(): DirectoryState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Built-in sites plus submitted sites, newest submission first. */
export function useAllSites(): DirectorySite[] {
  const { submissions } = useDirectory();
  return useMemo<DirectorySite[]>(
    () => [
      ...submissions.map((submission) => ({
        name: submission.name,
        url: submission.url,
        description: submission.description,
        category: submission.category,
        submittedAt: submission.createdAt,
        isUserSubmitted: true,
      })),
      ...sites,
    ],
    [submissions],
  );
}

/** Test-only helper: forget the in-memory snapshot so each test starts clean. */
export function resetDirectoryStoreForTests() {
  currentState = SERVER_STATE;
  loaded = false;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures in tests.
    }
  }
}

export function findListedSite(
  rawUrl: string,
  submissions: readonly UserSubmission[],
): { name: string; url: string } | undefined {
  const key = canonicalUrlKey(rawUrl);
  if (!key) return undefined;

  const builtIn = BUILT_IN_URLS.find((site) => canonicalUrlKey(site.url) === key);
  if (builtIn) return builtIn;

  const submitted = submissions.find((site) => canonicalUrlKey(site.url) === key);
  return submitted ? { name: submitted.name, url: submitted.url } : undefined;
}

/** Toggle the visitor's vote for a site. Returns the new pressed state. */
export function toggleVote(siteUrl: string): boolean {
  const current = getSnapshot();
  const wasVoted = current.votedUrls.includes(siteUrl);
  const votedUrls = wasVoted
    ? current.votedUrls.filter((value) => value !== siteUrl)
    : [...current.votedUrls, siteUrl].slice(-MAX_VOTES);
  saveState({ ...current, votedUrls });
  return !wasVoted;
}

export function addSubmission(input: NewSubmissionInput): AddSubmissionResult {
  const normalized = normalizeSubmissionUrl(input.url);
  if (!normalized.ok) return { ok: false, error: normalized.error };

  const current = getSnapshot();
  const duplicate = findListedSite(normalized.url, current.submissions);
  if (duplicate) {
    return { ok: false, error: `${duplicate.name} is already on Newbase.` };
  }

  const name = input.name.trim();
  if (name.length < SITE_NAME_MIN || name.length > SITE_NAME_MAX) {
    return {
      ok: false,
      error: `Add a site name between ${SITE_NAME_MIN} and ${SITE_NAME_MAX} characters.`,
    };
  }

  const description = input.description.trim();
  if (description.length < SITE_DESCRIPTION_MIN || description.length > SITE_DESCRIPTION_MAX) {
    return {
      ok: false,
      error: `Add a description between ${SITE_DESCRIPTION_MIN} and ${SITE_DESCRIPTION_MAX} characters.`,
    };
  }

  const category = getCategory(input.category);
  if (!category) return { ok: false, error: "Choose a category for your site." };

  const key = canonicalUrlKey(normalized.url);
  const submission: UserSubmission = {
    id: key,
    name,
    url: normalized.url,
    description,
    category: category.slug,
    createdAt: Date.now(),
  };

  saveState({
    ...current,
    submissions: [submission, ...current.submissions].slice(0, MAX_SUBMISSIONS),
  });

  return { ok: true, submission };
}
