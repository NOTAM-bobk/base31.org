import { categories, getCategory, type CategorySlug } from "@/data/categories";
import { sites } from "@/data/sites";
import type { UserSubmission } from "@/lib/directory-types";
import {
  canonicalUrlKey,
  normalizeSubmissionUrl,
  SITE_DESCRIPTION_MAX,
  validateSiteDescription,
  validateSiteName,
} from "@/lib/site-url";
import {
  isSitePricing,
  parseTags,
  TAGS_MAX,
  validateContactEmail,
  validatePricing,
  validateSubmitterName,
  validateTags,
  type SitePricing,
} from "@/lib/submission-fields";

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
  maker: string;
  email: string;
  pricing: SitePricing;
  tags: string[];
};

export type SubmissionValidationResult =
  { ok: true; value: ValidSubmission } | { ok: false; error: string };

export function validateSubmissionInput(input: {
  name: string;
  url: string;
  description: string;
  category: string;
  maker: string;
  email: string;
  pricing: string;
  tags: string | readonly unknown[];
}): SubmissionValidationResult {
  const normalized = normalizeSubmissionUrl(input.url);
  if (!normalized.ok) return { ok: false, error: normalized.error };

  const nameError = validateSiteName(input.name);
  if (nameError) return { ok: false, error: nameError };

  const descriptionError = validateSiteDescription(input.description);
  if (descriptionError) return { ok: false, error: descriptionError };

  const category = getCategory(input.category);
  if (!category) return { ok: false, error: "Choose a category for your site." };

  const makerError = validateSubmitterName(input.maker);
  if (makerError) return { ok: false, error: makerError };

  const emailError = validateContactEmail(input.email);
  if (emailError) return { ok: false, error: emailError };

  const pricingError = validatePricing(input.pricing);
  if (pricingError) return { ok: false, error: pricingError };

  const tagsError = validateTags(input.tags);
  if (tagsError) return { ok: false, error: tagsError };

  return {
    ok: true,
    value: {
      name: input.name.trim(),
      url: normalized.url,
      description: input.description.trim(),
      category: category.slug,
      maker: input.maker.trim(),
      email: input.email.trim(),
      pricing: input.pricing as SitePricing,
      tags: parseTags(input.tags),
    },
  };
}

/** Validate a submission returned by the shared backend. Older listings may lack the newer fields. */
export function parseUserSubmission(value: unknown): UserSubmission | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = typeof record["id"] === "string" ? record["id"].trim() : "";
  if (!id || id.length > 80) return null;

  const normalized = normalizeSubmissionUrl(typeof record["url"] === "string" ? record["url"] : "");
  if (!normalized.ok) return null;

  const name = typeof record["name"] === "string" ? record["name"].trim() : "";
  if (validateSiteName(name)) return null;

  const description = typeof record["description"] === "string" ? record["description"].trim() : "";
  const descriptionError = validateSiteDescription(description);
  if (descriptionError || description.length > SITE_DESCRIPTION_MAX) return null;

  const category = getCategory(typeof record["category"] === "string" ? record["category"] : "");
  if (!category) return null;

  const rawCreatedAt = record["createdAt"];
  const createdAt =
    typeof rawCreatedAt === "number" && Number.isFinite(rawCreatedAt)
      ? rawCreatedAt
      : Date.parse(typeof record["createdAt"] === "string" ? record["createdAt"] : "");

  const submission: UserSubmission = {
    id,
    name,
    url: normalized.url,
    description,
    category: category.slug,
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
  };

  const rawMaker = typeof record["maker"] === "string" ? record["maker"].trim() : "";
  if (rawMaker && !validateSubmitterName(rawMaker)) submission.maker = rawMaker;

  if (isSitePricing(record["pricing"])) submission.pricing = record["pricing"];

  if (Array.isArray(record["tags"])) {
    const tags = parseTags(record["tags"]).slice(0, TAGS_MAX);
    if (tags.length > 0 && !validateTags(tags)) submission.tags = tags;
  }

  return submission;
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
