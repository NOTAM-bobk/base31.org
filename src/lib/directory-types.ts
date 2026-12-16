import type { CategorySlug } from "@/data/categories";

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

export type DirectoryData = {
  /** Real vote totals keyed by the site's exact URL. */
  votes: Record<string, number>;
  /** URLs this browser's visitor has voted for. */
  votedUrls: string[];
  /** Sites added by every visitor, newest first. */
  submissions: UserSubmission[];
  /** Submission ids added by this browser's visitor. */
  mySubmissionIds: string[];
};
