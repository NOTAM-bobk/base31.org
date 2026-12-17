import { sites } from "@/data/sites";
import { publishToBase31 } from "@/lib/base31-publish.server";
import { canonicalUrlKey } from "@/lib/site-url";
import { voteGateMessage } from "@/lib/submission-fields";
import type { DirectoryData } from "@/lib/directory-types";
import {
  cleanSubmissions,
  findBuiltInSite,
  MAX_VOTES_PER_VOTER,
  parseUserSubmission,
  validateSubmissionInput,
} from "@/lib/directory-validation";

const DEFAULT_API_URL = "https://newbase-api.mathclass.uk";
const VOTER_COOKIE = "nb_voter";
const VOTER_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const REQUEST_TIMEOUT_MS = 8000;

function apiBaseUrl() {
  const configured = process.env["NEWBASE_API_URL"]?.trim();
  return (configured || DEFAULT_API_URL).replace(/\/+$/, "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readError(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined;
  return typeof value["error"] === "string" ? value["error"] : undefined;
}

function parseCookies(header: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    const name = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (name) cookies[name] = value;
  }
  return cookies;
}

function readVisitor(request: Request): { voterId: string; setCookie?: string } {
  const existing = parseCookies(request.headers.get("cookie"))[VOTER_COOKIE];
  if (existing && VOTER_PATTERN.test(existing)) return { voterId: existing };

  const voterId = crypto.randomUUID();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isHttps = new URL(request.url).protocol === "https:" || forwardedProto === "https";
  const attributes = [
    `${VOTER_COOKIE}=${voterId}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${COOKIE_MAX_AGE}`,
  ];
  if (isHttps) attributes.push("Secure");
  return { voterId, setCookie: attributes.join("; ") };
}

function jsonResponse(data: unknown, status = 200, setCookie?: string) {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  if (setCookie) headers.append("set-cookie", setCookie);
  return new Response(JSON.stringify(data), { status, headers });
}

async function callWorker(
  path: string,
  init: RequestInit,
): Promise<{ response: Response; body: unknown }> {
  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const body: unknown = await response.json().catch(() => null);
  return { response, body };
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

function buildListedUrlLookup(submissions: readonly { url: string }[]) {
  const lookup = new Map<string, string>();
  for (const site of sites) {
    const key = canonicalUrlKey(site.url);
    if (key) lookup.set(key, site.url);
  }
  for (const submission of submissions) {
    const key = canonicalUrlKey(submission.url);
    if (key && !lookup.has(key)) lookup.set(key, submission.url);
  }
  return lookup;
}

/**
 * The Worker normalizes URLs (for example, adding a trailing slash), but the
 * app keys votes by the exact listed URL. Map them back before sending state.
 */
function resolveListedUrl(rawUrl: string, lookup: ReadonlyMap<string, string>) {
  const key = canonicalUrlKey(rawUrl);
  return (key && lookup.get(key)) || rawUrl;
}

function parseVoteTotals(
  rawVotes: unknown,
  lookup: ReadonlyMap<string, string>,
): Record<string, number> {
  const votes: Record<string, number> = {};
  if (!isRecord(rawVotes)) return votes;
  for (const [url, count] of Object.entries(rawVotes)) {
    if (typeof count === "number" && Number.isFinite(count) && count > 0) {
      const key = resolveListedUrl(url, lookup);
      votes[key] = (votes[key] ?? 0) + Math.floor(count);
    }
  }
  return votes;
}

function parseWeeklyVoteTotals(
  rawWeekly: unknown,
  lookup: ReadonlyMap<string, string>,
): DirectoryData["weeklyVotes"] {
  const weeklyVotes: DirectoryData["weeklyVotes"] = {};
  if (!isRecord(rawWeekly)) return weeklyVotes;
  for (const [rawWeek, rawTotals] of Object.entries(rawWeekly)) {
    const week = Number(rawWeek);
    if (!Number.isInteger(week) || week < 0) continue;
    const totals = parseVoteTotals(rawTotals, lookup);
    if (Object.keys(totals).length > 0) weeklyVotes[week] = totals;
  }
  return weeklyVotes;
}

function parseStatePayload(body: unknown): DirectoryData {
  const record = isRecord(body) ? body : {};
  const submissions = Array.isArray(record["submissions"])
    ? cleanSubmissions(record["submissions"])
    : [];
  const lookup = buildListedUrlLookup(submissions);
  const votes = parseVoteTotals(record["votes"], lookup);
  const weeklyVotes = parseWeeklyVoteTotals(record["weeklyVotes"], lookup);

  const submissionIds = new Set(submissions.map((submission) => submission.id));
  const mySubmissionIds = uniqueStrings(record["mySubmissionIds"], 1000).filter((id) =>
    submissionIds.has(id),
  );
  const votedUrls = uniqueStrings(record["votedUrls"], MAX_VOTES_PER_VOTER).map((url) =>
    resolveListedUrl(url, lookup),
  );
  const rawWeekVoted = record["weekVotedUrls"];
  const weekVotedUrls = (
    Array.isArray(rawWeekVoted) ? uniqueStrings(rawWeekVoted, MAX_VOTES_PER_VOTER) : votedUrls
  ).map((url) => resolveListedUrl(url, lookup));

  return {
    votes,
    weeklyVotes,
    votedUrls: uniqueStrings(votedUrls, MAX_VOTES_PER_VOTER),
    weekVotedUrls: uniqueStrings(weekVotedUrls, MAX_VOTES_PER_VOTER),
    submissions,
    mySubmissionIds,
  };
}

function normalizeRawSiteUrl(value: unknown): string | null {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw || raw.length > 2048 || /\s/.test(raw)) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname || !url.hostname.includes(".")) return null;
    return raw;
  } catch {
    return null;
  }
}

export async function handleDirectoryRequest(request: Request): Promise<Response> {
  const method = request.method.toUpperCase();
  const { voterId, setCookie } = readVisitor(request);

  if (method === "GET") {
    try {
      const { response, body } = await callWorker(`/state?voter=${encodeURIComponent(voterId)}`, {
        headers: { accept: "application/json" },
      });
      if (!response.ok || !isRecord(body)) {
        return jsonResponse({ error: "Live votes are unavailable right now." }, 503, setCookie);
      }
      return jsonResponse(parseStatePayload(body), 200, setCookie);
    } catch {
      return jsonResponse({ error: "Live votes are unavailable right now." }, 503, setCookie);
    }
  }

  if (method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, setCookie);
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return jsonResponse({ error: "Cross-site requests are not allowed." }, 403, setCookie);
  }

  let body: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = await request.json();
    if (isRecord(parsed)) body = parsed;
  } catch {
    body = null;
  }
  if (!body) return jsonResponse({ error: "Invalid request." }, 400, setCookie);

  const action = body["action"];

  if (action === "toggle-vote") {
    const siteUrl = normalizeRawSiteUrl(body["url"]);
    if (!siteUrl) return jsonResponse({ error: "That site address is not valid." }, 400, setCookie);

    try {
      const { response, body: workerBody } = await callWorker("/vote", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ voterId, siteUrl }),
      });
      if (!response.ok || !isRecord(workerBody) || workerBody["ok"] !== true) {
        const code = readError(workerBody);
        const message =
          code === "vote_limit"
            ? "You have reached the vote limit for this browser."
            : code === "invalid_url"
              ? "That site address is not valid."
              : "Could not save your vote right now.";
        const status = response.status === 429 ? 429 : response.status === 400 ? 400 : 502;
        return jsonResponse({ error: message }, status, setCookie);
      }
      const votes = typeof workerBody["votes"] === "number" ? workerBody["votes"] : 0;
      const rawWeek = workerBody["week"];
      const rawWeekVotes = workerBody["weekVotes"];
      const week =
        typeof rawWeek === "number" && Number.isInteger(rawWeek) && rawWeek >= 0 ? rawWeek : null;
      const weekVotes =
        typeof rawWeekVotes === "number" && Number.isFinite(rawWeekVotes)
          ? Math.max(0, Math.floor(rawWeekVotes))
          : null;
      return jsonResponse(
        {
          ok: true,
          voted: Boolean(workerBody["voted"]),
          votes: Number.isFinite(votes) ? Math.max(0, Math.floor(votes)) : 0,
          ...(week !== null ? { week } : {}),
          ...(weekVotes !== null ? { weekVotes } : {}),
          votedUrls: uniqueStrings(workerBody["votedUrls"], MAX_VOTES_PER_VOTER),
          ...(Array.isArray(workerBody["weekVotedUrls"])
            ? {
                weekVotedUrls: uniqueStrings(workerBody["weekVotedUrls"], MAX_VOTES_PER_VOTER),
              }
            : {}),
        },
        200,
        setCookie,
      );
    } catch {
      return jsonResponse({ error: "Could not save your vote right now." }, 503, setCookie);
    }
  }

  if (action === "submit") {
    const categoryValue = body["category"];
    const categoriesValue = body["categories"];
    const rawCategories = Array.isArray(categoriesValue)
      ? categoriesValue
      : typeof categoriesValue === "string"
        ? categoriesValue
        : undefined;
    const rawTags = body["tags"];
    const validation = validateSubmissionInput({
      name: typeof body["name"] === "string" ? body["name"] : "",
      url: typeof body["url"] === "string" ? body["url"] : "",
      description: typeof body["description"] === "string" ? body["description"] : "",
      category: typeof categoryValue === "string" ? categoryValue : "",
      ...(rawCategories !== undefined ? { categories: rawCategories } : {}),
      maker: typeof body["maker"] === "string" ? body["maker"] : "",
      ...(typeof body["makerUrl"] === "string" ? { makerUrl: body["makerUrl"] } : {}),
      ...(typeof body["language"] === "string" ? { language: body["language"] } : {}),
      ...(typeof body["launchYear"] === "number" || typeof body["launchYear"] === "string"
        ? { launchYear: body["launchYear"] }
        : {}),
      email: typeof body["email"] === "string" ? body["email"] : "",
      pricing: typeof body["pricing"] === "string" ? body["pricing"] : "",
      tags: Array.isArray(rawTags)
        ? rawTags.filter((tag): tag is string => typeof tag === "string")
        : typeof rawTags === "string"
          ? rawTags
          : [],
    });
    if (!validation.ok) return jsonResponse({ error: validation.error }, 400, setCookie);

    const builtIn = findBuiltInSite(validation.value.url);
    if (builtIn) {
      return jsonResponse({ error: `${builtIn.name} is already on base31.org.` }, 409, setCookie);
    }

    try {
      const { response, body: workerBody } = await callWorker("/submit", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ voterId, ...validation.value }),
      });
      const errorBody = isRecord(workerBody) ? workerBody : null;
      if (!response.ok || !isRecord(workerBody) || workerBody["ok"] !== true) {
        const code = readError(errorBody);
        let message = "Could not publish your site right now.";
        let status = 502;
        if (code === "duplicate") {
          const name = typeof errorBody?.["name"] === "string" ? errorBody["name"] : "That site";
          message = `${name} is already on base31.org.`;
          status = 409;
        } else if (code === "full") {
          message = "The directory is not accepting new sites right now.";
          status = 503;
        } else if (code === "submit_limit") {
          message = "You have reached the submission limit for this browser.";
          status = 429;
        } else if (code === "vote_required") {
          message = voteGateMessage();
          status = 403;
        } else if (
          code === "invalid_url" ||
          code === "invalid_name" ||
          code === "invalid_description" ||
          code === "invalid_category" ||
          code === "invalid_categories" ||
          code === "invalid_maker" ||
          code === "invalid_maker_url" ||
          code === "invalid_language" ||
          code === "invalid_launch_year" ||
          code === "invalid_email" ||
          code === "invalid_pricing" ||
          code === "invalid_tags"
        ) {
          message = "Check your site details and try again.";
          status = 400;
        }
        return jsonResponse({ error: message }, status, setCookie);
      }

      const submission = parseUserSubmission(workerBody["submission"]);
      if (!submission) {
        return jsonResponse({ error: "Could not publish your site right now." }, 502, setCookie);
      }
      // Keep the client's canonical URL in case the backend normalized a redirect-free URL differently.
      const normalizedKey = canonicalUrlKey(submission.url);
      if (!normalizedKey) {
        return jsonResponse({ error: "Could not publish your site right now." }, 502, setCookie);
      }
      let base31Published = false;
      try {
        ({ published: base31Published } = await publishToBase31(submission));
      } catch {
        base31Published = false;
      }
      return jsonResponse({ ok: true, submission, base31Published }, 201, setCookie);
    } catch {
      return jsonResponse({ error: "Could not publish your site right now." }, 503, setCookie);
    }
  }

  return jsonResponse({ error: "Unknown action." }, 400, setCookie);
}
