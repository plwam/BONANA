// Source unique pour la préférence de thème : clé localStorage, événement de
// synchronisation et script d'initialisation injecté dans le <head>.
export type ThemeName = "light" | "dark";

export const THEME_STORAGE_KEY = "bonana-theme";
export const THEME_CHANGE_EVENT = "bonana-theme-change";

/** Normalise une valeur stockée : seuls « light » et « dark » sont acceptés. */
export function parseStoredTheme(value: string | null | undefined): ThemeName | null {
  if (value === "dark" || value === "light") return value;
  return null;
}

/** Choisit le thème : préférence enregistrée d'abord, puis choix du système. */
export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): ThemeName {
  return parseStoredTheme(stored) ?? (prefersDark ? "dark" : "light");
}

/** Script inline exécuté avant le premier rendu pour éviter tout flash de couleur. */
export function themeScript(): string {
  return `(function(){var e=document.documentElement;try{var c=localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY,
  )});var d=c?c==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;e.setAttribute("data-theme",d?"dark":"light");e.style.colorScheme=d?"dark":"light";}catch(_){e.setAttribute("data-theme","light");}e.classList.add("bn-js");})();`;
}
