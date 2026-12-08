/* Light and dark mode. The palettes themselves live in globals.css under
   :root and :root[data-theme="dark"]; this file decides which one is on. */

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Page background per theme — the browser chrome and the installed app use it. Keep in step with --bg. */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#f7f3ec",
  dark: "#16151d",
};

/** Inlined in <head> so the right palette is on before the first paint:
    the visitor's saved choice if there is one, otherwise whatever their system prefers. */
export const themeInitScript = `(function(){var t=matchMedia("${DARK_QUERY}").matches?"dark":"light";try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");if(s==="light"||s==="dark")t=s}catch(e){}document.documentElement.dataset.theme=t})()`;
