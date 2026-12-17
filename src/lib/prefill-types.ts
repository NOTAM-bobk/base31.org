import type { CategorySlug } from "@/data/categories";
import type { SitePricing } from "@/lib/submission-fields";

/** Where a prefill suggestion came from: an AI model or page metadata alone. */
export type PrefillSource = "ai" | "metadata";

export type PrefillSuggestion = {
  name: string;
  description: string;
  categories: CategorySlug[];
  tags: string[];
  pricing?: SitePricing;
  maker?: string;
  language?: string;
};

export type PrefillResponse =
  { ok: true; source: PrefillSource; fields: PrefillSuggestion } | { ok: false; error: string };
