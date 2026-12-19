import { create } from "zustand";
import { DEFAULT_THEME, THEMES } from "../constants/index.js";

const STORAGE_KEY = "pulse-theme";

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

const applyTheme = (theme) => document.documentElement.setAttribute("data-theme", theme);

export const useThemeStore = create((set) => {
  const theme = readStoredTheme();
  applyTheme(theme); // runs on import, so the first paint already uses the saved theme

  return {
    theme,
    setTheme: (next) => {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage can be unavailable (private mode); the theme still applies for this session.
      }
      applyTheme(next);
      set({ theme: next });
    },
  };
});
