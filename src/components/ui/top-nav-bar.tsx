import { useState } from "react";
import { motion } from "framer-motion";
import { Home, LineChart, CreditCard, MessageCircle, Trophy, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", icon: Home },
  { label: "Portfolio", icon: LineChart },
  { label: "Transactions", icon: CreditCard },
  { label: "Messages", icon: MessageCircle },
  { label: "Rewards", icon: Trophy },
  { label: "Profile", icon: User },
];

const LABEL_WIDTH = 72;

export function TopNavBar({ className, defaultIndex = 0 }: { className?: string; defaultIndex?: number }) {
  const [activeIndex, setActiveIndex] = useState(defaultIndex);

  return (
    <motion.nav
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      aria-label="Top Navigation"
      className={cn(
        "fixed inset-x-0 top-4 z-20 mx-auto flex h-[52px] w-fit min-w-[320px] max-w-[95vw] items-center space-x-1 rounded-full border border-border bg-card p-2 shadow-xl",
        className,
      )}
    >
      {navItems.map((item, idx) => {
        const Icon = item.icon;
        const isActive = activeIndex === idx;
        return (
          <motion.button
            key={item.label}
            whileTap={{ scale: 0.97 }}
            type="button"
            aria-label={item.label}
            onClick={() => setActiveIndex(idx)}
            className={cn(
              "relative flex h-10 min-w-[44px] items-center rounded-full px-3 py-2 transition-colors duration-200 focus:outline-none",
              isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted",
            )}
          >
            <Icon size={22} strokeWidth={2} aria-hidden />
            <motion.div
              initial={false}
              animate={{
                width: isActive ? LABEL_WIDTH : 0,
                opacity: isActive ? 1 : 0,
                marginLeft: isActive ? 8 : 0,
              }}
              transition={{ width: { type: "spring", stiffness: 350, damping: 32 }, opacity: { duration: 0.19 } }}
              className="flex max-w-[72px] items-center overflow-hidden"
            >
              <span className="select-none overflow-hidden text-ellipsis whitespace-nowrap text-xs font-medium" title={item.label}>
                {item.label}
              </span>
            </motion.div>
          </motion.button>
        );
      })}
    </motion.nav>
  );
}

export default TopNavBar;
