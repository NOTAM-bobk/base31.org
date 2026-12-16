import {
  Baby,
  BookOpen,
  Calculator,
  Clapperboard,
  Code2,
  FolderSearch,
  Gamepad2,
  HeartPulse,
  Palette,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug } from "@/data/categories";

export type CategoryVisual = {
  icon: LucideIcon;
  iconClass: string;
  tileClass: string;
  chipClass: string;
  dotClass: string;
  /** Soft gradient used behind each site card's browser preview. */
  coverClass: string;
  /** Saturated fill used inside the card preview mock. */
  solidClass: string;
};

export const categoryVisuals: Record<CategorySlug, CategoryVisual> = {
  games: {
    icon: Gamepad2,
    iconClass: "text-sky-700 dark:text-sky-300",
    tileClass: "border-sky-500/20 bg-sky-500/10",
    chipClass: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dotClass: "bg-sky-500",
    coverClass:
      "from-sky-200 via-cyan-50 to-indigo-200 dark:from-sky-950 dark:via-cyan-950 dark:to-indigo-950",
    solidClass: "bg-sky-600",
  },
  kids: {
    icon: Baby,
    iconClass: "text-amber-700 dark:text-amber-300",
    tileClass: "border-amber-500/20 bg-amber-500/10",
    chipClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClass: "bg-amber-500",
    coverClass:
      "from-amber-200 via-orange-50 to-yellow-100 dark:from-amber-950 dark:via-orange-950 dark:to-yellow-950",
    solidClass: "bg-amber-500",
  },
  media: {
    icon: Clapperboard,
    iconClass: "text-rose-700 dark:text-rose-300",
    tileClass: "border-rose-500/20 bg-rose-500/10",
    chipClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dotClass: "bg-rose-500",
    coverClass:
      "from-rose-200 via-pink-50 to-orange-100 dark:from-rose-950 dark:via-pink-950 dark:to-orange-950",
    solidClass: "bg-rose-500",
  },
  "ai-tools": {
    icon: Sparkles,
    iconClass: "text-violet-700 dark:text-violet-300",
    tileClass: "border-violet-500/20 bg-violet-500/10",
    chipClass: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dotClass: "bg-violet-500",
    coverClass:
      "from-violet-300 via-fuchsia-50 to-sky-200 dark:from-violet-950 dark:via-fuchsia-950 dark:to-sky-950",
    solidClass: "bg-violet-600",
  },
  design: {
    icon: Palette,
    iconClass: "text-emerald-700 dark:text-emerald-300",
    tileClass: "border-emerald-500/20 bg-emerald-500/10",
    chipClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
    coverClass:
      "from-emerald-200 via-teal-50 to-lime-100 dark:from-emerald-950 dark:via-teal-950 dark:to-lime-950",
    solidClass: "bg-emerald-600",
  },
  developer: {
    icon: Code2,
    iconClass: "text-orange-700 dark:text-orange-300",
    tileClass: "border-orange-500/20 bg-orange-500/10",
    chipClass: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
    dotClass: "bg-orange-500",
    coverClass:
      "from-orange-200 via-amber-50 to-rose-100 dark:from-orange-950 dark:via-amber-950 dark:to-rose-950",
    solidClass: "bg-orange-500",
  },
  directories: {
    icon: FolderSearch,
    iconClass: "text-cyan-700 dark:text-cyan-300",
    tileClass: "border-cyan-500/20 bg-cyan-500/10",
    chipClass: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    dotClass: "bg-cyan-500",
    coverClass:
      "from-cyan-200 via-sky-50 to-blue-200 dark:from-cyan-950 dark:via-sky-950 dark:to-blue-950",
    solidClass: "bg-cyan-600",
  },
  productivity: {
    icon: Calculator,
    iconClass: "text-teal-700 dark:text-teal-300",
    tileClass: "border-teal-500/20 bg-teal-500/10",
    chipClass: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    dotClass: "bg-teal-500",
    coverClass:
      "from-teal-200 via-emerald-50 to-cyan-100 dark:from-teal-950 dark:via-emerald-950 dark:to-cyan-950",
    solidClass: "bg-teal-600",
  },
  wellbeing: {
    icon: HeartPulse,
    iconClass: "text-fuchsia-700 dark:text-fuchsia-300",
    tileClass: "border-fuchsia-500/20 bg-fuchsia-500/10",
    chipClass: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    dotClass: "bg-fuchsia-500",
    coverClass:
      "from-fuchsia-200 via-rose-50 to-amber-100 dark:from-fuchsia-950 dark:via-rose-950 dark:to-amber-950",
    solidClass: "bg-fuchsia-600",
  },
  reference: {
    icon: BookOpen,
    iconClass: "text-indigo-700 dark:text-indigo-300",
    tileClass: "border-indigo-500/20 bg-indigo-500/10",
    chipClass: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    dotClass: "bg-indigo-500",
    coverClass:
      "from-indigo-300 via-blue-50 to-violet-200 dark:from-indigo-950 dark:via-blue-950 dark:to-violet-950",
    solidClass: "bg-indigo-600",
  },
};
