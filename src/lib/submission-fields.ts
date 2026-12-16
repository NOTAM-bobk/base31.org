import { canonicalUrlKey } from "@/lib/site-url";

export type SitePricing = "free" | "freemium" | "paid";

/** Visitors must back this many other sites before their own site can go live. */
export const VOTES_REQUIRED_BEFORE_SUBMIT = 3;

export const SUBMITTER_NAME_MIN = 2;
export const SUBMITTER_NAME_MAX = 48;
export const CONTACT_EMAIL_MAX = 120;
export const CATEGORIES_MIN = 1;
export const CATEGORIES_MAX = 3;
export const TAGS_MIN = 2;
export const TAGS_MAX = 5;
export const TAG_MIN_LENGTH = 2;
export const TAG_MAX_LENGTH = 20;

export const PRICING_OPTIONS: readonly { value: SitePricing; label: string; hint: string }[] = [
  { value: "free", label: "Free", hint: "No payment needed" },
  { value: "freemium", label: "Freemium", hint: "Free tier, paid extras" },
  { value: "paid", label: "Paid", hint: "Payment or credits needed" },
];

const PRICING_VALUES = new Set<string>(PRICING_OPTIONS.map((option) => option.value));
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TAG_SPLIT = /[,\n]/;

export function isSitePricing(value: unknown): value is SitePricing {
  return typeof value === "string" && PRICING_VALUES.has(value);
}

export function pricingLabel(value: SitePricing): string {
  return PRICING_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, "").replace(/\s+/g, " ").toLowerCase();
}

/** Turn a comma-separated string or an array into clean, unique tags. */
export function parseTags(value: string | readonly unknown[]): string[] {
  const parts: string[] = [];
  if (typeof value === "string") {
    parts.push(...value.split(TAG_SPLIT));
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === "string") parts.push(...item.split(TAG_SPLIT));
    }
  }

  const tags: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const tag = normalizeTag(part);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
    if (tags.length >= TAGS_MAX + 4) break;
  }
  return tags;
}

export function validateSubmitterName(value: string): string | null {
  const name = value.trim();
  if (name.length < SUBMITTER_NAME_MIN) return "Add your name or your team's name.";
  if (name.length > SUBMITTER_NAME_MAX) {
    return `Keep the name under ${SUBMITTER_NAME_MAX} characters.`;
  }
  return null;
}

export function validateContactEmail(value: string): string | null {
  const email = value.trim();
  if (!email) return "Add a contact email so we can reach you about this listing.";
  if (email.length > CONTACT_EMAIL_MAX) {
    return `Keep the email under ${CONTACT_EMAIL_MAX} characters.`;
  }
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address, like you@example.com.";
  return null;
}

export function validatePricing(value: string): string | null {
  if (!value) return "Pick how people pay for your site.";
  if (!isSitePricing(value)) return "Pick Free, Freemium or Paid.";
  return null;
}

export function validateTags(value: string | readonly unknown[]): string | null {
  const tags = parseTags(value);
  if (tags.length < TAGS_MIN) return `Add at least ${TAGS_MIN} tags so people can find your site.`;
  if (tags.length > TAGS_MAX) return `Use up to ${TAGS_MAX} tags.`;
  for (const tag of tags) {
    if (tag.length < TAG_MIN_LENGTH || tag.length > TAG_MAX_LENGTH) {
      return `Each tag needs ${TAG_MIN_LENGTH} to ${TAG_MAX_LENGTH} characters.`;
    }
  }
  return null;
}

/** Count votes that back sites other than the one being submitted. */
export function countSupportVotes(votedUrls: readonly string[], excludeUrl?: string): number {
  if (!excludeUrl) return votedUrls.length;
  const excludeKey = canonicalUrlKey(excludeUrl);
  return votedUrls.filter((url) => canonicalUrlKey(url) !== excludeKey).length;
}

export function voteGateMessage(): string {
  return `Vote for ${VOTES_REQUIRED_BEFORE_SUBMIT} other sites before submitting yours.`;
}
