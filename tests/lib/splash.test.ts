import { describe, expect, it } from 'vitest';
import {
  APPLE_DEVICES,
  buildSplashScreens,
  splashMedia,
  splashSvg,
  SPLASH_BACKGROUNDS,
} from '@/lib/pwa/splash';
import { shouldPrecache } from '@/lib/pwa/precache';

const IPHONE_15 = { width: 393, height: 852, pixelRatio: 3, models: 'iPhone 15' };

describe('iOS launch screens', () => {
  it('builds one image per device, orientation and colour scheme', () => {
    const screens = buildSplashScreens([IPHONE_15]);
    expect(screens.map((screen) => screen.path)).toEqual([
      'splash/apple-splash-1179x2556-light.png',
      'splash/apple-splash-1179x2556-dark.png',
      'splash/apple-splash-2556x1179-light.png',
      'splash/apple-splash-2556x1179-dark.png',
    ]);
  });

  it('uses portrait device dimensions in the media query of both orientations', () => {
    expect(splashMedia(IPHONE_15, 'landscape', 'dark')).toBe(
      'screen and (device-width: 393px) and (device-height: 852px) and ' +
        '(-webkit-device-pixel-ratio: 3) and (orientation: landscape) and ' +
        '(prefers-color-scheme: dark)',
    );
  });

  it('declares each device only once and never repeats a file or media query', () => {
    const keys = APPLE_DEVICES.map((d) => `${d.width}x${d.height}@${d.pixelRatio}`);
    expect(new Set(keys).size).toBe(keys.length);
    const screens = buildSplashScreens();
    expect(new Set(screens.map((screen) => screen.path)).size).toBe(screens.length);
    expect(new Set(screens.map((screen) => screen.media)).size).toBe(screens.length);
  });

  it('draws the background of the colour scheme and centres the logo', () => {
    const svg = splashSvg({ width: 1000, height: 2000, colorScheme: 'dark' });
    expect(svg).toContain('width="1000" height="2000"');
    expect(svg).toContain(`fill="${SPLASH_BACKGROUNDS.dark}"`);
    expect(svg).toContain('<svg x="375" y="875" width="250" height="250"');
  });

  it('keeps the launch screens out of the service worker precache', () => {
    expect(shouldPrecache('splash/apple-splash-1179x2556-light.png')).toBe(false);
  });
});
