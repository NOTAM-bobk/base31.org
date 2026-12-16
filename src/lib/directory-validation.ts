import { categories, getCategory, type CategorySlug } from "@/data/categories";
import { sites } from "@/data/sites";
import type { UserSubmission } from "@/lib/directory-types";
import {
  canonicalUrlKey,
  normalizeSubmissionUrl,
  SITE_DESCRIPTION_MAX,
  SITE_DESCRIPTION_MIN,
  SITE_NAME_MAX,
  SITE_NAME_MIN,
} from "@/lib/site-url";

export const MAX_SUBMISSIONS = 1000;
export const MAX_VOTES_PER_VOTER = 500;

const BUILT_IN_SITES = sites.map((site) => ({ name: site.name, url: site.url }));
const BUILT_IN_KEYS = new Set(sites.map((site) => canonicalUrlKey(site.url)));
const CATEGORY_SLUGS = new Set<string>(categories.map((category) => category.slug));

export function isCategorySlug(value: unknown): value is CategorySlug {
  return typeof value === "string" && CATEGORY_SLUGS.has(value);
}

export function findBuiltInSite(rawUrl: string): { name: string; url: string } | undefined {
  const key = canonicalUrlKey(rawUrl);
  if (!key || !BUILT_IN_KEYS.has(key)) return undefined;
  return BUILT_IN_SITES.find((site) => canonicalUrlKey(site.url) === key);
}

export function findListedSite(
  rawUrl: string,
  submissions: readonly Pick<UserSubmission, "name" | "url">[],
): { name: string; url: string } | undefined {
  const builtIn = findBuiltInSite(rawUrl);
  if (builtIn) return builtIn;

  const key = canonicalUrlKey(rawUrl);
  if (!key) return undefined;
  const submitted = submissions.find((site) => canonicalUrlKey(site.url) === key);
  return submitted ? { name: submitted.name, url: submitted.url } : undefined;
}

export type ValidSubmission = {
  name: string;
  url: string;
  description: string;
  category: CategorySlug;
};

export type SubmissionValidationResult =
  { ok: true; value: ValidSubmission } | { ok: false; error: string };

export function validateSubmissionInput(input: {
  name: string;
  url: string;
  description: string;
  category: string;
}): SubmissionValidationResult {
  const normalized = normalizeSubmissionUrl(input.url);
  if (!normalized.ok) return { ok: false, error: normalized.error };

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

  return {
    ok: true,
    value: { name, url: normalized.url, description, category: category.slug },
  };
}

/** Validate a submission returned by the shared backend. */
export function parseUserSubmission(value: unknown): UserSubmission | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = typeof record["id"] === "string" ? record["id"].trim() : "";
  if (!id || id.length > 80) return null;

  const validation = validateSubmissionInput({
    name: typeof record["name"] === "string" ? record["name"] : "",
    url: typeof record["url"] === "string" ? record["url"] : "",
    description: typeof record["description"] === "string" ? record["description"] : "",
    category: typeof record["category"] === "string" ? record["category"] : "",
  });
  if (!validation.ok) return null;

  const rawCreatedAt = record["createdAt"];
  const createdAt =
    typeof rawCreatedAt === "number" && Number.isFinite(rawCreatedAt)
      ? rawCreatedAt
      : Date.parse(typeof record["createdAt"] === "string" ? record["createdAt"] : "");

  return {
    id,
    ...validation.value,
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
  };
}

/** Drop submissions that duplicate a built-in site or repeat another submission. */
export function cleanSubmissions(values: readonly unknown[]): UserSubmission[] {
  const submissions: UserSubmission[] = [];
  const seenIds = new Set<string>();
  const seenKeys = new Set(BUILT_IN_KEYS);

  for (const value of values) {
    const submission = parseUserSubmission(value);
    if (!submission) continue;
    const key = canonicalUrlKey(submission.url);
    if (seenIds.has(submission.id) || seenKeys.has(key)) continue;
    seenIds.add(submission.id);
    seenKeys.add(key);
    submissions.push(submission);
    if (submissions.length >= MAX_SUBMISSIONS) break;
  }

  return submissions.sort((a, b) => b.createdAt - a.createdAt);
}
