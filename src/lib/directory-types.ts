import type { CategorySlug } from "@/data/categories";
import type { WeeklyVoteMap } from "@/data/rank";
import type { SitePricing } from "@/lib/submission-fields";

export type UserSubmission = {
  id: string;
  name: string;
  url: string;
  description: string;
  /** Primary category (first item of `categories`). Kept for older clients. */
  category: CategorySlug;
  /** Every category the listing belongs to, primary first. */
  categories: CategorySlug[];
  createdAt: number;
  /** Public display name of the maker or team that submitted the site. */
  maker?: string;
  makerUrl?: string;
  language?: string;
  launchYear?: number;
  pricing?: SitePricing;
  tags?: string[];
};

export type NewSubmissionInput = {
  name: string;
  url: string;
  description: string;
  category?: CategorySlug | undefined;
  categories?: CategorySlug[] | undefined;
  maker: string;
  /** Public link to the maker's portfolio or profile. */
  makerUrl?: string;
  language?: string;
  launchYear?: number;
  /** Kept private. Used only to reach the submitter about the listing. */
  email: string;
  pricing: SitePricing | "";
  tags: readonly string[];
};

export type DirectoryData = {
  /** Real vote totals keyed by the site's exact URL. */
  votes: Record<string, number>;
  /** Vote totals inside each launch-based 7-day window, keyed by week index. */
  weeklyVotes: WeeklyVoteMap;
  /** URLs this browser's visitor has an active vote for, across all weeks. */
  votedUrls: string[];
  /** URLs this browser's visitor has voted for in the open week. */
  weekVotedUrls: string[];
  /** Sites added by every visitor, newest first. */
  submissions: UserSubmission[];
  /** Submission ids added by this browser's visitor. */
  mySubmissionIds: string[];
};
