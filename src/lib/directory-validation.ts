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
  CATEGORIES_MAX,
  CATEGORIES_MIN,
  isSitePricing,
  normalizeLaunchYear,
  normalizeMakerUrl,
  parseTags,
  TAGS_MAX,
  validateContactEmail,
  validateLanguage,
  validateLaunchYear,
  validateMakerUrl,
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
  categories: CategorySlug[];
  maker: string;
  makerUrl?: string;
  language?: string;
  launchYear?: number;
  email: string;
  pricing: SitePricing;
  tags: string[];
};

export type SubmissionValidationResult =
  { ok: true; value: ValidSubmission } | { ok: false; error: string };

/**
 * Normalize one or more requested categories into an ordered, unique list.
 * Accepts the newer `categories` list or the legacy single `category` field.
 */
export function parseSubmissionCategories(input: {
  category?: string | undefined;
  categories?: string | readonly unknown[] | undefined;
}): { ok: true; value: CategorySlug[] } | { ok: false; error: string } {
  let raw: readonly unknown[];
  if (Array.isArray(input.categories)) {
    raw = input.categories;
  } else if (typeof input.categories === "string") {
    raw = input.categories.split(",");
  } else if (input.category) {
    raw = [input.category];
  } else {
    raw = [];
  }

  const chosen: CategorySlug[] = [];
  for (const item of raw) {
    if (typeof item !== "string" || !item.trim()) return { ok: false, error: "invalid" };
    const category = getCategory(item.trim());
    if (!category) return { ok: false, error: "invalid" };
    if (!chosen.includes(category.slug)) chosen.push(category.slug);
  }

  if (chosen.length < CATEGORIES_MIN) {
    return { ok: false, error: "Pick at least one collection for your site." };
  }
  if (chosen.length > CATEGORIES_MAX) {
    return { ok: false, error: `Pick up to ${CATEGORIES_MAX} collections.` };
  }
  return { ok: true, value: chosen };
}

export function validateSubmissionInput(input: {
  name: string;
  url: string;
  description: string;
  category?: string | undefined;
  categories?: string | readonly unknown[] | undefined;
  maker: string;
  makerUrl?: string | undefined;
  language?: string | undefined;
  launchYear?: string | number | undefined;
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

  const parsedCategories = parseSubmissionCategories({
    category: input.category,
    categories: input.categories,
  });
  if (!parsedCategories.ok) {
    return {
      ok: false,
      error:
        parsedCategories.error === "invalid"
          ? "Choose a category for your site."
          : parsedCategories.error,
    };
  }

  const makerError = validateSubmitterName(input.maker);
  if (makerError) return { ok: false, error: makerError };

  const emailError = validateContactEmail(input.email);
  if (emailError) return { ok: false, error: emailError };

  const pricingError = validatePricing(input.pricing);
  if (pricingError) return { ok: false, error: pricingError };

  const tagsError = validateTags(input.tags);
  if (tagsError) return { ok: false, error: tagsError };

  const languageValue = typeof input.language === "string" ? input.language.trim() : "";
  if (languageValue) {
    const languageError = validateLanguage(languageValue);
    if (languageError) return { ok: false, error: languageError };
  }

  const makerUrlValue = typeof input.makerUrl === "string" ? input.makerUrl.trim() : "";
  const makerUrlError = validateMakerUrl(makerUrlValue);
  if (makerUrlError) return { ok: false, error: makerUrlError };
  const makerUrl = makerUrlValue ? normalizeMakerUrl(makerUrlValue) : "";

  const launchYearError = validateLaunchYear(input.launchYear);
  if (launchYearError) return { ok: false, error: launchYearError };
  const launchYear = normalizeLaunchYear(input.launchYear);

  const chosenCategories = parsedCategories.value;
  return {
    ok: true,
    value: {
      name: input.name.trim(),
      url: normalized.url,
      description: input.description.trim(),
      category: chosenCategories[0]!,
      categories: chosenCategories,
      maker: input.maker.trim(),
      ...(makerUrl ? { makerUrl } : {}),
      ...(languageValue ? { language: languageValue } : {}),
      ...(launchYear !== undefined ? { launchYear } : {}),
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

  const rawCategories = Array.isArray(record["categories"])
    ? record["categories"]
    : typeof record["categories"] === "string"
      ? [record["categories"]]
      : typeof record["category"] === "string"
        ? [record["category"]]
        : [];
  const categorySlugs: CategorySlug[] = [];
  for (const raw of rawCategories) {
    const category = getCategory(typeof raw === "string" ? raw.trim() : "");
    if (category && !categorySlugs.includes(category.slug)) categorySlugs.push(category.slug);
    if (categorySlugs.length >= CATEGORIES_MAX) break;
  }
  if (categorySlugs.length === 0) return null;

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
    category: categorySlugs[0]!,
    categories: categorySlugs,
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
  };

  const rawMaker = typeof record["maker"] === "string" ? record["maker"].trim() : "";
  if (rawMaker && !validateSubmitterName(rawMaker)) submission.maker = rawMaker;

  if (isSitePricing(record["pricing"])) submission.pricing = record["pricing"];

  if (Array.isArray(record["tags"])) {
    const tags = parseTags(record["tags"]).slice(0, TAGS_MAX);
    if (tags.length > 0 && !validateTags(tags)) submission.tags = tags;
  }

  const rawLanguage = typeof record["language"] === "string" ? record["language"].trim() : "";
  if (rawLanguage && !validateLanguage(rawLanguage)) submission.language = rawLanguage;

  const rawMakerUrl = typeof record["makerUrl"] === "string" ? record["makerUrl"].trim() : "";
  if (rawMakerUrl && !validateMakerUrl(rawMakerUrl)) {
    const makerUrl = normalizeMakerUrl(rawMakerUrl);
    if (makerUrl) submission.makerUrl = makerUrl;
  }

  const launchYear = normalizeLaunchYear(
    typeof record["launchYear"] === "number"
      ? record["launchYear"]
      : typeof record["launchYear"] === "string"
        ? record["launchYear"]
        : undefined,
  );
  if (launchYear !== undefined && !validateLaunchYear(launchYear)) {
    submission.launchYear = launchYear;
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
