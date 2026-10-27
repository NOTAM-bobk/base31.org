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

type CategoryVisual = {
  icon: LucideIcon;
  iconClass: string;
  tileClass: string;
  chipClass: string;
  dotClass: string;
};

export const categoryVisuals: Record<CategorySlug, CategoryVisual> = {
  games: {
    icon: Gamepad2,
    iconClass: "text-sky-700 dark:text-sky-300",
    tileClass: "border-sky-500/20 bg-sky-500/10",
    chipClass: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dotClass: "bg-sky-500",
  },
  kids: {
    icon: Baby,
    iconClass: "text-amber-700 dark:text-amber-300",
    tileClass: "border-amber-500/20 bg-amber-500/10",
    chipClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dotClass: "bg-amber-500",
  },
  media: {
    icon: Clapperboard,
    iconClass: "text-rose-700 dark:text-rose-300",
    tileClass: "border-rose-500/20 bg-rose-500/10",
    chipClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dotClass: "bg-rose-500",
  },
  "ai-tools": {
    icon: Sparkles,
    iconClass: "text-violet-700 dark:text-violet-300",
    tileClass: "border-violet-500/20 bg-violet-500/10",
    chipClass: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dotClass: "bg-violet-500",
  },
  design: {
    icon: Palette,
    iconClass: "text-emerald-700 dark:text-emerald-300",
    tileClass: "border-emerald-500/20 bg-emerald-500/10",
    chipClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  },
  developer: {
    icon: Code2,
    iconClass: "text-orange-700 dark:text-orange-300",
    tileClass: "border-orange-500/20 bg-orange-500/10",
    chipClass: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
    dotClass: "bg-orange-500",
  },
  directories: {
    icon: FolderSearch,
    iconClass: "text-cyan-700 dark:text-cyan-300",
    tileClass: "border-cyan-500/20 bg-cyan-500/10",
    chipClass: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    dotClass: "bg-cyan-500",
  },
  productivity: {
    icon: Calculator,
    iconClass: "text-teal-700 dark:text-teal-300",
    tileClass: "border-teal-500/20 bg-teal-500/10",
    chipClass: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    dotClass: "bg-teal-500",
  },
  wellbeing: {
    icon: HeartPulse,
    iconClass: "text-fuchsia-700 dark:text-fuchsia-300",
    tileClass: "border-fuchsia-500/20 bg-fuchsia-500/10",
    chipClass: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    dotClass: "bg-fuchsia-500",
  },
  reference: {
    icon: BookOpen,
    iconClass: "text-indigo-700 dark:text-indigo-300",
    tileClass: "border-indigo-500/20 bg-indigo-500/10",
    chipClass: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    dotClass: "bg-indigo-500",
  },
};
