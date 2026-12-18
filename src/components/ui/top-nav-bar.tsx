import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Compass,
  Gamepad2,
  Info,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Sun,
  Trophy,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { setTheme, useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const navItems = [
  { label: "Discover", icon: Compass },
  { label: "Rank", icon: Trophy },
  { label: "Categories", icon: LayoutGrid },
  { label: "Games", icon: Gamepad2 },
  { label: "Profile", icon: User },
];

const MENU_ITEM_CLASS =
  "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-150 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const THEME_BUTTON_CLASS =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function MenuRow({
  icon: Icon,
  label,
  badge,
}: {
  icon: LucideIcon;
  label: string;
  badge?: string;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-foreground/25 bg-card text-foreground transition-colors duration-150 group-hover:border-foreground group-hover:bg-brand-soft group-hover:text-brand"
      >
        <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2 text-[15px] font-semibold leading-tight tracking-[-0.01em] text-foreground">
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
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground/50 transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:text-brand"
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </>
  );
}

function ThemeChoices() {
  const isDark = useTheme() === "dark";

  return (
    <div className="flex items-center justify-between gap-3 px-1">
      <span id="theme-choice-label" className="text-sm font-medium text-foreground">
        Theme
      </span>
      <div
        role="group"
        aria-labelledby="theme-choice-label"
        className="inline-flex rounded-full border border-border bg-muted/60 p-1"
      >
        <button
          type="button"
          aria-pressed={!isDark}
          onClick={() => setTheme("light")}
          className={cn(
            THEME_BUTTON_CLASS,
            !isDark
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Sun className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Light
        </button>
        <button
          type="button"
          aria-pressed={isDark}
          onClick={() => setTheme("dark")}
          className={cn(
            THEME_BUTTON_CLASS,
            isDark
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Moon className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Dark
        </button>
      </div>
    </div>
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
      <nav
        aria-label="Top Navigation"
        className={cn(
          "nav-pop-in sketch-nav fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-30 mx-auto flex h-14 w-fit max-w-[calc(100vw-1.5rem)] items-center space-x-0.5 rounded-full bg-card p-1.5 sm:top-4 sm:h-[52px] sm:space-x-1 sm:p-2",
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
                isActive
                  ? "bg-foreground text-background shadow-[0_2px_0_var(--brand)]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon
                size={22}
                strokeWidth={2}
                aria-hidden
                className={cn(
                  "motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                  isActive && "scale-110",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "hidden select-none overflow-hidden whitespace-nowrap text-xs font-medium transition-[max-width,opacity,margin-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:inline-block",
                  isActive ? "ml-2 max-w-[68px] opacity-100" : "ml-0 max-w-0 opacity-0",
                )}
              >
                {item.label}
              </span>
            </Button>
          );
        })}

        <span
          aria-hidden="true"
          className="mx-0.5 hidden h-5 w-px shrink-0 self-center bg-border sm:block"
        />

        <Button
          variant="ghost"
          type="button"
          aria-label="Search sites"
          title="Search sites"
          onClick={handleSearch}
          className="relative flex h-11 min-w-[38px] items-center justify-center rounded-full px-2 py-2 text-muted-foreground transition-[color,background-color,transform,scale] duration-200 hover:bg-muted motion-safe:active:scale-95 sm:h-10 sm:min-w-[44px] sm:px-3 [&_svg]:size-[21px] sm:[&_svg]:size-[22px]"
        >
          <Search
            size={22}
            strokeWidth={2}
            aria-hidden
            className="motion-safe:transition-transform motion-safe:duration-200"
          />
        </Button>

        <Button
          ref={menuTriggerRef}
          variant="ghost"
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          title="Menu"
          onClick={handleOpenMenu}
          className={cn(
            "relative flex h-11 min-w-[38px] items-center justify-center rounded-full px-2 py-2 transition-[color,background-color,transform,scale] duration-200 motion-safe:active:scale-95 sm:h-10 sm:min-w-[44px] sm:px-3 [&_svg]:size-[21px] sm:[&_svg]:size-[22px]",
            menuOpen
              ? "bg-brand-soft text-brand"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Menu
            size={22}
            strokeWidth={2}
            aria-hidden
            className="motion-safe:transition-transform motion-safe:duration-200"
          />
        </Button>
      </nav>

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
          className="flex w-[82vw] max-w-[21rem] flex-col gap-0 border-l border-border bg-background p-0 shadow-2xl"
        >
          <SheetHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b-[1.5px] border-dashed border-border px-4 py-3.5 text-left">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src="/icon.svg"
                alt=""
                width={36}
                height={36}
                className="size-10 shrink-0 rotate-[-6deg] rounded-full border-2 border-foreground/85 bg-card p-1.5"
              />
              <SheetTitle className="font-display text-xl font-semibold leading-none tracking-[-0.04em] text-foreground">
                base31.org
              </SheetTitle>
              <SheetDescription className="sr-only">
                Site menu and appearance settings
              </SheetDescription>
            </div>
            <SheetClose asChild>
              <button
                type="button"
                aria-label="Close menu"
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors duration-150 hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <X className="size-[18px]" strokeWidth={2} aria-hidden="true" />
              </button>
            </SheetClose>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <nav aria-label="Site menu">
              <ul className="space-y-0.5">
                <li>
                  <button type="button" onClick={handleSearch} className={MENU_ITEM_CLASS}>
                    <MenuRow icon={Search} label="Search" />
                  </button>
                </li>
                <li>
                  <Link to="/blog" onClick={closeMenu} className={MENU_ITEM_CLASS}>
                    <MenuRow icon={BookOpen} label="Blog" />
                  </Link>
                </li>
                <li>
                  <Link to="/submit" onClick={closeMenu} className={MENU_ITEM_CLASS}>
                    <MenuRow icon={ArrowUpRight} label="Submit a site" badge="Free" />
                  </Link>
                </li>
                <li>
                  <Link to="/about" onClick={closeMenu} className={MENU_ITEM_CLASS}>
                    <MenuRow icon={Info} label="About us" />
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="mx-1 mt-5 border-t-[1.5px] border-dashed border-border pt-4">
              <ThemeChoices />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export default TopNavBar;
