import {
  Baby,
  BookOpen,
  Brain,
  Calculator,
  Camera,
  Clapperboard,
  Code2,
  FolderSearch,
  Gamepad2,
  HeartPulse,
  MapPin,
  Palette,
  Scissors,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug } from "@/data/categories";

export type CategoryVisual = {
  icon: LucideIcon;
  iconClass: string;
  tileClass: string;
  chipClass: string;
  dotClass: string;
  /** Soft neutral cover used behind each site card's browser preview fallback. */
  coverClass: string;
  /** Accent fill used inside the card preview fallback. */
  solidClass: string;
};

const icons: Record<CategorySlug, LucideIcon> = {
  games: Gamepad2,
  quizzes: Brain,
  media: Clapperboard,
  kids: Baby,
  "ai-tools": Sparkles,
  design: Palette,
  photography: Camera,
  printables: Scissors,
  developer: Code2,
  directories: FolderSearch,
  community: Users,
  productivity: Calculator,
  finance: Wallet,
  wellbeing: HeartPulse,
  local: MapPin,
  reference: BookOpen,
};

/**
 * Categories share one quiet, neutral treatment. The icon shape and name do the
 * work; the only color is the single site accent, used for dots and fallbacks.
 */
const sharedVisual = {
  iconClass: "text-foreground/70",
  tileClass: "border-border bg-muted/60",
  chipClass: "bg-muted text-muted-foreground",
  dotClass: "bg-brand",
  coverClass:
    "from-stone-100 via-white to-red-50 dark:from-stone-900 dark:via-stone-900 dark:to-red-950/30",
  solidClass: "bg-brand",
} as const;

export const categoryVisuals = Object.fromEntries(
  (Object.keys(icons) as CategorySlug[]).map((slug) => [
    slug,
    { icon: icons[slug], ...sharedVisual },
  ]),
) as Record<CategorySlug, CategoryVisual>;
