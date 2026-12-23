import type { ThemePreference } from "@/types";

export const THEME_STORAGE_KEY = "revisionary:v1";

export function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveIsDark(theme: ThemePreference): boolean {
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return getSystemPrefersDark();
}

export function applyTheme(theme: ThemePreference) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", resolveIsDark(theme));
}

/**
 * Runs before hydration (inline in <head>) to set the theme class and avoid a flash.
 * Keep this as plain serialisable JS. Revisionary is dark-first, so the default is dark.
 */
export const themeInitScript = `(function(){try{var raw=localStorage.getItem("${THEME_STORAGE_KEY}");var theme="dark";if(raw){var parsed=JSON.parse(raw);if(parsed&&parsed.settings&&parsed.settings.theme){theme=parsed.settings.theme;}}var dark=theme==="dark"||(theme==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(dark){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`;
