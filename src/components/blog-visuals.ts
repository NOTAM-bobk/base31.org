import type { BlogPost } from "@/data/blog";

export type BlogAccent = {
  /** Gradient used on the post cover. */
  coverClass: string;
  /** Pill used for the topic label. */
  chipClass: string;
  /** Small dot or bar next to meta text. */
  dotClass: string;
  /** Solid button or link accent. */
  textClass: string;
};

export const blogAccents: Record<BlogPost["accent"], BlogAccent> = {
  violet: {
    coverClass:
      "from-violet-500 via-indigo-400 to-sky-300 dark:from-violet-900 dark:via-indigo-900 dark:to-sky-900",
    chipClass: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dotClass: "bg-violet-500",
    textClass: "text-violet-700 dark:text-violet-300",
  },
  emerald: {
    coverClass:
      "from-emerald-500 via-teal-400 to-lime-300 dark:from-emerald-900 dark:via-teal-900 dark:to-lime-900",
    chipClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-700 dark:text-emerald-300",
  },
  amber: {
    coverClass:
      "from-amber-500 via-orange-400 to-rose-300 dark:from-amber-900 dark:via-orange-900 dark:to-rose-900",
    chipClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClass: "bg-amber-500",
    textClass: "text-amber-700 dark:text-amber-300",
  },
  sky: {
    coverClass:
      "from-sky-500 via-cyan-400 to-emerald-300 dark:from-sky-900 dark:via-cyan-900 dark:to-emerald-900",
    chipClass: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dotClass: "bg-sky-500",
    textClass: "text-sky-700 dark:text-sky-300",
  },
  rose: {
    coverClass:
      "from-rose-500 via-pink-400 to-orange-300 dark:from-rose-900 dark:via-pink-900 dark:to-orange-900",
    chipClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dotClass: "bg-rose-500",
    textClass: "text-rose-700 dark:text-rose-300",
  },
};
