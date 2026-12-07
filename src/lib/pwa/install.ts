/** Pure helpers that decide when to suggest installing the app. */

export const INSTALL_DISMISSED_STORAGE_KEY = 'rentfolio:pwa-install-dismissed-at';

/** After dismissing the install suggestion it is not shown again for this long. */
export const INSTALL_SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;

/** Minimal shape of `navigator` needed to detect the platform (easy to fake in tests). */
export interface NavigatorLike {
  userAgent: string;
  maxTouchPoints?: number;
  /** Non-standard iOS Safari flag: `true` when launched from the home screen. */
  standalone?: boolean;
}

/**
 * Detects iOS and iPadOS. Since iPadOS 13 Safari reports a desktop macOS user agent, so iPads are
 * recognised by the combination of "Macintosh" and a touch screen.
 */
export function isIos(nav: NavigatorLike): boolean {
  if (/iPhone|iPad|iPod/.test(nav.userAgent)) return true;
  return /Macintosh/.test(nav.userAgent) && (nav.maxTouchPoints ?? 0) > 1;
}

/** Whether the site is running as an installed app (home screen / standalone window). */
export function isStandalone(nav: NavigatorLike, displayModeStandalone: boolean): boolean {
  return displayModeStandalone || nav.standalone === true;
}

/**
 * On iOS there is no install API: the user must use "Share → Add to Home Screen". Since iOS 16.4
 * that option also exists in third-party browsers, but not in in-app web views (Instagram,
 * Facebook…), where suggesting it would be misleading.
 */
export function canInstallManuallyOnIos(nav: NavigatorLike): boolean {
  if (!isIos(nav)) return false;
  return !/FBAN|FBAV|Instagram|Line\/|GSA\//.test(nav.userAgent);
}

/** Parses the stored dismissal timestamp; invalid values count as "never dismissed". */
export function parseDismissedAt(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** Whether the install suggestion may be shown, given when it was last dismissed. */
export function isInstallPromptSnoozed(dismissedAt: number | null, now: number): boolean {
  return dismissedAt !== null && now - dismissedAt < INSTALL_SNOOZE_MS;
}
