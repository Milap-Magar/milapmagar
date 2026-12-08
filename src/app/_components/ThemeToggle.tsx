"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { DARK_QUERY, THEME_COLOR, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null; // storage blocked: the choice just won't outlive the tab
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  // keep the mobile browser chrome the same colour as the page
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", THEME_COLOR[theme]));
}

function toggleTheme() {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    /* storage blocked: still switch for this visit */
  }
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || typeof document.startViewTransition !== "function") {
    applyTheme(next);
    return;
  }
  // The theme is applied either way; `ready` only rejects when the browser skips the fade (e.g. a hidden tab).
  document.startViewTransition(() => applyTheme(next)).ready.catch(() => {});
}

/** Sun/moon button. The icon is picked in CSS from data-theme, which the script in <head>
    sets before first paint — so there is no state here and nothing to mismatch on hydration. */
export default function ThemeToggle() {
  useEffect(() => {
    applyTheme(currentTheme());
    // Until the visitor picks a side, follow the system when it flips (e.g. at sunset).
    const system = window.matchMedia(DARK_QUERY);
    const follow = () => {
      if (!savedTheme()) applyTheme(system.matches ? "dark" : "light");
    };
    system.addEventListener("change", follow);
    return () => system.removeEventListener("change", follow);
  }, []);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className="flex size-[34px] items-center justify-center rounded-full border border-line-strong text-fg-2 transition-colors hover:border-accent hover:text-accent"
    >
      <Moon className="h-4 w-4 dark:hidden" strokeWidth={1.75} />
      <Sun className="hidden h-4 w-4 dark:block" strokeWidth={1.75} />
    </button>
  );
}
