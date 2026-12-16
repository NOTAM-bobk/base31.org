import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Compass, Trophy, LayoutGrid, Gamepad2, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Discover", icon: Compass },
  { label: "Rank", icon: Trophy },
  { label: "Categories", icon: LayoutGrid },
  { label: "Games", icon: Gamepad2 },
  { label: "Profile", icon: User },
];

const LABEL_WIDTH = 68;

export function TopNavBar({
  className,
  defaultIndex = 0,
  activeIndex: controlledIndex,
  onSelect,
}: {
  className?: string;
  defaultIndex?: number;
  activeIndex?: number;
  onSelect?: (index: number) => void;
}) {
  const [localIndex, setLocalIndex] = useState(defaultIndex);
  const activeIndex = controlledIndex ?? localIndex;
  const reducedMotion = useReducedMotion();

  return (
    <motion.nav
      initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      aria-label="Top Navigation"
      className={cn(
        "fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-30 mx-auto flex h-14 w-fit max-w-[calc(100vw-1.5rem)] items-center space-x-0.5 rounded-full border border-border bg-card p-1.5 shadow-lg sm:top-4 sm:h-[52px] sm:space-x-1 sm:p-2",
        className,
      )}
    >
      {navItems.map((item, idx) => {
        const Icon = item.icon;
        const isActive = activeIndex === idx;
        return (
          <Button
            variant="ghost"
            key={item.label}
            type="button"
            aria-label={item.label}
            aria-pressed={isActive}
            title={item.label}
            onClick={() => {
              setLocalIndex(idx);
              onSelect?.(idx);
            }}
            className={cn(
              "relative flex h-11 min-w-[44px] items-center justify-center gap-0 rounded-full px-2.5 py-2 transition-[color,background-color,transform,scale] duration-200 motion-safe:active:scale-95 sm:h-10 sm:px-3 [&_svg]:size-[21px] sm:[&_svg]:size-[22px]",
              isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Icon
              size={22}
              strokeWidth={2}
              aria-hidden
              className={cn(
                "motion-safe:transition-transform motion-safe:duration-200",
                isActive && "scale-110",
              )}
            />
            <motion.div
              initial={false}
              animate={{
                width: isActive ? LABEL_WIDTH : 0,
                opacity: isActive ? 1 : 0,
                marginLeft: isActive ? 8 : 0,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      width: { type: "spring", stiffness: 350, damping: 32 },
                      opacity: { duration: 0.19 },
                    }
              }
              className="hidden max-w-[68px] items-center overflow-hidden sm:flex"
            >
              <span
                className="select-none overflow-hidden text-ellipsis whitespace-nowrap text-xs font-medium"
                title={item.label}
              >
                {item.label}
              </span>
            </motion.div>
          </Button>
        );
      })}
    </motion.nav>
  );
}

export default TopNavBar;
