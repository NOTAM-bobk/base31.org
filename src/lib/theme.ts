import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "base31-theme";
export const THEME_EVENT = "base31:themechange";
export const THEME_COLOR_LIGHT = "#FBFAF8";
export const THEME_COLOR_DARK = "#171614";

/** Runs in <head> before paint so the saved theme applies without a flash. */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;if(d)e.classList.add("dark");else e.classList.remove("dark");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?"${THEME_COLOR_DARK}":"${THEME_COLOR_LIGHT}");}catch(e){}})();`;

export function getTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function syncThemeColor(isDark: boolean) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isDark ? THEME_COLOR_DARK : THEME_COLOR_LIGHT);
}

export function setTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
  syncThemeColor(theme === "dark");
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked (private mode); the theme still applies for this visit.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    try {
      if (window.localStorage.getItem(THEME_STORAGE_KEY)) return;
    } catch {
      // Treat blocked storage as no saved preference.
    }
    document.documentElement.classList.toggle("dark", Boolean(media?.matches));
    syncThemeColor(Boolean(media?.matches));
    onChange();
  };

  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  media?.addEventListener?.("change", onSystemChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    media?.removeEventListener?.("change", onSystemChange);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "light");
}
