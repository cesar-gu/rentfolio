import { SITE } from './site';

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'rentfolio:theme';

export function nextTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

export function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/** Applies the theme to the document and optionally remembers the user's preference. */
export function applyTheme(theme: Theme, persist = false): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  // Status bar colour of the browser and of the installed app (Android).
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', theme === 'dark' ? SITE.themeColorDark : SITE.themeColor);
  });
  if (!persist) return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable: the theme only applies to this visit.
  }
}
