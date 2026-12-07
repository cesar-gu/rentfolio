/**
 * iOS launch screens (`apple-touch-startup-image`).
 *
 * iOS ignores the manifest for the launch screen of an installed web app: without an image whose
 * media query matches the exact device, it shows a blank screen while the app loads. These helpers
 * describe the images (generated at build time by `src/integrations/appleSplashScreens.ts`) and
 * the `<link>` tags that reference them.
 */

/** Screen in CSS pixels, portrait orientation, as reported by `device-width`/`device-height`. */
export interface AppleDevice {
  width: number;
  height: number;
  pixelRatio: number;
  /** Models sharing this screen; documentation only. */
  models: string;
}

export type SplashOrientation = 'portrait' | 'landscape';
export type SplashColorScheme = 'light' | 'dark';

export interface SplashScreen {
  /** Path relative to the site root, e.g. `splash/apple-splash-1179x2556-light.png`. */
  path: string;
  /** Image size in physical pixels. */
  width: number;
  height: number;
  media: string;
  colorScheme: SplashColorScheme;
}

/**
 * iPhone and iPad screens supported by current iOS/iPadOS versions.
 * Reviewed: December 2026. Source: Apple Human Interface Guidelines, "Layout → Specifications".
 */
export const APPLE_DEVICES: readonly AppleDevice[] = [
  { width: 440, height: 956, pixelRatio: 3, models: 'iPhone 16/17 Pro Max' },
  { width: 420, height: 912, pixelRatio: 3, models: 'iPhone Air' },
  { width: 402, height: 874, pixelRatio: 3, models: 'iPhone 16 Pro, 17, 17 Pro' },
  { width: 430, height: 932, pixelRatio: 3, models: 'iPhone 14 Pro Max, 15/16 Plus, 15 Pro Max' },
  { width: 393, height: 852, pixelRatio: 3, models: 'iPhone 14 Pro, 15, 15 Pro, 16' },
  { width: 428, height: 926, pixelRatio: 3, models: 'iPhone 12/13 Pro Max, 14 Plus' },
  { width: 390, height: 844, pixelRatio: 3, models: 'iPhone 12, 12/13 Pro, 13, 14, 16e' },
  { width: 375, height: 812, pixelRatio: 3, models: 'iPhone X, XS, 11 Pro, 12/13 mini' },
  { width: 414, height: 896, pixelRatio: 3, models: 'iPhone XS Max, 11 Pro Max' },
  { width: 414, height: 896, pixelRatio: 2, models: 'iPhone XR, 11' },
  { width: 414, height: 736, pixelRatio: 3, models: 'iPhone 6s/7/8 Plus' },
  { width: 375, height: 667, pixelRatio: 2, models: 'iPhone 6s/7/8, SE (2nd/3rd gen)' },
  { width: 320, height: 568, pixelRatio: 2, models: 'iPhone SE (1st gen)' },
  { width: 1032, height: 1376, pixelRatio: 2, models: 'iPad Pro 13" (M4+)' },
  { width: 1024, height: 1366, pixelRatio: 2, models: 'iPad Pro 12.9", iPad Air 13"' },
  { width: 834, height: 1210, pixelRatio: 2, models: 'iPad Pro 11" (M4+)' },
  { width: 834, height: 1194, pixelRatio: 2, models: 'iPad Pro 11" (1st–4th gen)' },
  { width: 820, height: 1180, pixelRatio: 2, models: 'iPad Air 10.9"/11", iPad (10th gen+)' },
  { width: 834, height: 1112, pixelRatio: 2, models: 'iPad Air (3rd gen), iPad Pro 10.5"' },
  { width: 810, height: 1080, pixelRatio: 2, models: 'iPad 10.2" (7th–9th gen)' },
  { width: 768, height: 1024, pixelRatio: 2, models: 'iPad mini (5th gen), iPad 9.7"' },
  { width: 744, height: 1133, pixelRatio: 2, models: 'iPad mini (6th gen+)' },
];

/** Launch screen background per colour scheme (matches `bg-slate-50` / `bg-slate-950`). */
export const SPLASH_BACKGROUNDS: Record<SplashColorScheme, string> = {
  light: '#f8fafc',
  dark: '#020617',
};

export const SPLASH_DIRECTORY = 'splash';

const ORIENTATIONS: readonly SplashOrientation[] = ['portrait', 'landscape'];
const COLOR_SCHEMES: readonly SplashColorScheme[] = ['light', 'dark'];

/** Media query that matches one device, orientation and colour scheme. */
export function splashMedia(
  device: AppleDevice,
  orientation: SplashOrientation,
  colorScheme: SplashColorScheme,
): string {
  // `device-width`/`device-height` are always the portrait values, whatever the orientation.
  return [
    'screen',
    `(device-width: ${device.width}px)`,
    `(device-height: ${device.height}px)`,
    `(-webkit-device-pixel-ratio: ${device.pixelRatio})`,
    `(orientation: ${orientation})`,
    `(prefers-color-scheme: ${colorScheme})`,
  ].join(' and ');
}

/** Every launch screen to generate: each device × orientation × colour scheme. */
export function buildSplashScreens(
  devices: readonly AppleDevice[] = APPLE_DEVICES,
): SplashScreen[] {
  return devices.flatMap((device) =>
    ORIENTATIONS.flatMap((orientation) => {
      const portraitWidth = device.width * device.pixelRatio;
      const portraitHeight = device.height * device.pixelRatio;
      const [width, height] =
        orientation === 'portrait'
          ? [portraitWidth, portraitHeight]
          : [portraitHeight, portraitWidth];
      return COLOR_SCHEMES.map((colorScheme) => ({
        path: `${SPLASH_DIRECTORY}/apple-splash-${width}x${height}-${colorScheme}.png`,
        width,
        height,
        media: splashMedia(device, orientation, colorScheme),
        colorScheme,
      }));
    }),
  );
}

/** Rentfolio logo (same drawing as `public/favicon.svg`), on a 32×32 grid. */
const LOGO = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#g)"/><path d="M8 16.5 16 9.5l8 7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 23v-4.5M16 23v-7M21 23v-9.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`;

/** Share of the shortest side taken by the logo. */
const LOGO_SCALE = 0.25;

/** SVG of a launch screen: plain background with the logo centred. */
export function splashSvg(screen: Pick<SplashScreen, 'width' | 'height' | 'colorScheme'>): string {
  const size = Math.round(Math.min(screen.width, screen.height) * LOGO_SCALE);
  const x = Math.round((screen.width - size) / 2);
  const y = Math.round((screen.height - size) / 2);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${screen.width}" height="${screen.height}" viewBox="0 0 ${screen.width} ${screen.height}">` +
    `<rect width="100%" height="100%" fill="${SPLASH_BACKGROUNDS[screen.colorScheme]}"/>` +
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 32 32">${LOGO}</svg>` +
    `</svg>`
  );
}
