import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Compass,
  EllipsisVertical,
  Gamepad2,
  Info,
  LayoutGrid,
  Mail,
  Search,
  Trophy,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LEGAL_CONTACT_EMAIL } from "@/data/legal";

const navItems = [
  { label: "Discover", icon: Compass },
  { label: "Rank", icon: Trophy },
  { label: "Categories", icon: LayoutGrid },
  { label: "Games", icon: Gamepad2 },
  { label: "Profile", icon: User },
];

const LABEL_WIDTH = 68;

const MENU_ITEM_CLASS =
  "group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl px-3 py-3 text-left transition-colors duration-150 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function MenuRow({
  icon: Icon,
  label,
  description,
  badge,
}: {
  icon: LucideIcon;
  label: string;
  description: string;
  badge?: string;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors duration-150 group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand"
      >
        <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[15px] font-semibold leading-tight tracking-[-0.01em] text-foreground">
          {label}
          {badge ? (
            <span
              aria-hidden="true"
              className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand"
            >
              {badge}
            </span>
          ) : null}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground/50 transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </>
  );
}

export function TopNavBar({
  className,
  defaultIndex = 0,
  activeIndex: controlledIndex,
  onSelect,
  onSearch,
}: {
  className?: string;
  defaultIndex?: number;
  activeIndex?: number;
  onSelect?: (index: number) => void;
  onSearch?: () => void;
}) {
  const [localIndex, setLocalIndex] = useState(defaultIndex);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const shouldRestoreFocus = useRef(true);
  const activeIndex = controlledIndex ?? localIndex;
  const reducedMotion = useReducedMotion();

  const handleOpenMenu = () => {
    shouldRestoreFocus.current = true;
    setMenuOpen(true);
  };
  // Link clicks leave the page, so do not pull focus back to the trigger.
  const closeMenu = () => {
    shouldRestoreFocus.current = false;
    setMenuOpen(false);
  };
  const handleSearch = () => {
    shouldRestoreFocus.current = false;
    setMenuOpen(false);
    onSearch?.();
  };

  return (
    <>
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
                "relative flex h-11 min-w-[38px] items-center justify-center gap-0 rounded-full px-2 py-2 transition-[color,background-color,transform,scale] duration-200 motion-safe:active:scale-95 sm:h-10 sm:min-w-[44px] sm:px-3 [&_svg]:size-[21px] sm:[&_svg]:size-[22px]",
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
                  className="select-none overflow-ellipsis whitespace-nowrap text-xs font-medium"
                  title={item.label}
                >
                  {item.label}
                </span>
              </motion.div>
            </Button>
          );
        })}

        <ThemeToggle
          className={cn(
            "relative flex h-11 min-w-[38px] items-center justify-center rounded-full px-2 py-2 text-muted-foreground transition-[color,background-color,transform,scale] duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-95 sm:h-10 sm:min-w-[44px] sm:px-3 [&_svg]:size-[21px] sm:[&_svg]:size-[22px]",
          )}
        />

        <Button
          ref={menuTriggerRef}
          variant="ghost"
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          title="More"
          onClick={handleOpenMenu}
          className={cn(
            "relative flex h-11 min-w-[38px] items-center justify-center rounded-full px-2 py-2 transition-[color,background-color,transform,scale] duration-200 motion-safe:active:scale-95 sm:h-10 sm:min-w-[44px] sm:px-3 [&_svg]:size-[21px] sm:[&_svg]:size-[22px]",
            menuOpen ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted",
          )}
        >
          <EllipsisVertical
            size={22}
            strokeWidth={2}
            aria-hidden
            className="motion-safe:transition-transform motion-safe:duration-200"
          />
        </Button>
      </motion.nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          id="site-menu"
          side="right"
          showCloseButton={false}
          overlayClassName="bg-black/45 backdrop-blur-[2px]"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (shouldRestoreFocus.current) menuTriggerRef.current?.focus();
          }}
          className="flex w-[88vw] max-w-[23rem] flex-col gap-0 border-l border-border bg-background p-0 shadow-2xl sm:max-w-[24rem]"
        >
          <SheetHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-border px-5 py-4 text-left sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src="/icon.svg"
                alt=""
                width={40}
                height={40}
                className="size-10 shrink-0 rounded-[12px]"
              />
              <div className="min-w-0">
                <SheetTitle className="font-display text-xl font-semibold leading-none tracking-[-0.04em] text-foreground">
                  base31.org
                </SheetTitle>
                <SheetDescription className="mt-1.5 truncate text-xs leading-none text-muted-foreground">
                  Find something new.
                </SheetDescription>
              </div>
            </div>
            <SheetClose asChild>
              <button
                type="button"
                aria-label="Close menu"
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors duration-150 hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <X className="size-[18px]" strokeWidth={2} aria-hidden="true" />
              </button>
            </SheetClose>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
              Menu
            </p>
            <nav aria-label="Site menu" className="mt-2">
              <ul className="space-y-0.5">
                <li>
                  <button type="button" onClick={handleSearch} className={MENU_ITEM_CLASS}>
                    <MenuRow
                      icon={Search}
                      label="Search"
                      description="Find sites by name, topic, or tag"
                    />
                  </button>
                </li>
                <li>
                  <Link to="/blog" onClick={closeMenu} className={MENU_ITEM_CLASS}>
                    <MenuRow
                      icon={BookOpen}
                      label="Blog"
                      description="Notes on curation and the small web"
                    />
                  </Link>
                </li>
                <li>
                  <Link to="/submit" onClick={closeMenu} className={MENU_ITEM_CLASS}>
                    <MenuRow
                      icon={ArrowUpRight}
                      label="Submit a site"
                      description="Put your project on the map"
                      badge="Free"
                    />
                  </Link>
                </li>
                <li>
                  <Link to="/about" onClick={closeMenu} className={MENU_ITEM_CLASS}>
                    <MenuRow
                      icon={Info}
                      label="About us"
                      description="Why base31.org exists and how it works"
                    />
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="mx-1 mt-7 rounded-2xl border border-border bg-muted/30 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[-0.01em] text-foreground">
                <Mail className="size-4 text-brand" strokeWidth={1.9} aria-hidden="true" />
                Say hello
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Questions, ideas or a listing to fix? We read every note.
              </p>
              <a
                href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                className="mt-2 inline-flex min-h-9 items-center rounded-md text-[13px] font-medium text-brand underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {LEGAL_CONTACT_EMAIL}
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
            <p className="text-xs text-muted-foreground">A hand-picked index of the small web.</p>
            <span className="size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export default TopNavBar;
