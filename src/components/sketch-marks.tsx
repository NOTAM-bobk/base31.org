import { cn } from "@/lib/utils";

/**
 * Hand-drawn red squiggle used under page titles and section headings.
 * It matches the squiggle that underlines footer links on hover.
 */
export function SketchSquiggle({
  className,
  strokeWidth = 2.6,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("block h-2.5 w-full overflow-visible", className)}
      fill="none"
    >
      <path
        d="M2 6.2 C14 1.2 22 8.6 34 5 S52 1.2 64 5 S84 8.6 96 4.6 S112 1.6 118 5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default SketchSquiggle;
