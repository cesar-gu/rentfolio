import { describe, expect, it } from 'vitest';
import {
  canInstallManuallyOnIos,
  INSTALL_SNOOZE_MS,
  isInstallPromptSnoozed,
  isIos,
  isStandalone,
  parseDismissedAt,
} from '@/lib/pwa/install';
import { buildWebManifest } from '@/lib/pwa/manifest';
import {
  createPrecacheManifest,
  fnv1a,
  normalizeBase,
  shouldPrecache,
  toPrecacheUrl,
} from '@/lib/pwa/precache';

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD_DESKTOP_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';

describe('buildWebManifest', () => {
  const manifest = buildWebManifest((path) => `/rentfolio${path}`);

  it('scopes every URL to the base path', () => {
    expect(manifest.start_url).toBe('/rentfolio/');
    expect(manifest.scope).toBe('/rentfolio/');
    expect(manifest.id).toBe('/rentfolio/');
    for (const icon of manifest.icons) expect(icon.src.startsWith('/rentfolio/')).toBe(true);
    for (const shortcut of manifest.shortcuts ?? []) {
      expect(shortcut.url.startsWith('/rentfolio/')).toBe(true);
    }
  });

  it('meets the installability requirements of Android', () => {
    expect(manifest.display).toBe('standalone');
    const pngSizes = manifest.icons.filter((icon) => icon.type === 'image/png');
    expect(pngSizes.some((icon) => icon.sizes === '192x192' && icon.purpose === 'any')).toBe(true);
    expect(pngSizes.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any')).toBe(true);
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });
});

describe('precache', () => {
  it.each([
    ['index.html', true],
    ['calculadora/index.html', true],
    ['404.html', true],
    ['_astro/CalculatorApp.Cmd-PED4.js', true],
    ['_astro/BaseLayout.D015KrS8.css', true],
    ['_astro/inter-latin-wght-normal.Dx4kXJAl.woff2', true],
    ['_astro/inter-latin-ext-wght-normal.DO1Apj_S.woff2', true],
    ['_astro/inter-cyrillic-wght-normal.DqGufNeO.woff2', false],
    ['_astro/inter-greek-ext-wght-normal.DlzME5K_.woff2', false],
    ['manifest.webmanifest', true],
    ['icon-192.png', true],
    ['favicon.svg', true],
    ['og-image.png', false],
    ['sitemap-index.xml', false],
    ['robots.txt', false],
    ['sw.js', false],
  ])('shouldPrecache(%s) is %s', (path, expected) => {
    expect(shouldPrecache(path)).toBe(expected);
  });

  it('normalizes the base path', () => {
    expect(normalizeBase('/rentfolio')).toBe('/rentfolio/');
    expect(normalizeBase('/rentfolio/')).toBe('/rentfolio/');
    expect(normalizeBase('/')).toBe('/');
    expect(normalizeBase('')).toBe('/');
  });

  it('maps directory indexes to URLs with a trailing slash', () => {
    expect(toPrecacheUrl('index.html', '/rentfolio')).toBe('/rentfolio/');
    expect(toPrecacheUrl('calculadora/index.html', '/rentfolio')).toBe('/rentfolio/calculadora/');
    expect(toPrecacheUrl('404.html', '/rentfolio')).toBe('/rentfolio/404.html');
    expect(toPrecacheUrl('_astro/app.js', '/')).toBe('/_astro/app.js');
  });

  it('builds a sorted manifest whose version changes with the content', () => {
    const files = [
      { path: 'robots.txt', hash: 'a' },
      { path: 'index.html', hash: 'b' },
      { path: '_astro/app.js', hash: 'c' },
    ];
    const manifest = createPrecacheManifest(files, '/rentfolio');
    expect(manifest.urls).toEqual(['/rentfolio/_astro/app.js', '/rentfolio/']);

    const changed = createPrecacheManifest(
      files.map((file) => (file.path === 'index.html' ? { ...file, hash: 'x' } : file)),
      '/rentfolio',
    );
    expect(changed.version).not.toBe(manifest.version);

    const unrelatedChange = createPrecacheManifest(
      files.map((file) => (file.path === 'robots.txt' ? { ...file, hash: 'x' } : file)),
      '/rentfolio',
    );
    expect(unrelatedChange.version).toBe(manifest.version);
  });

  it('hashes deterministically', () => {
    expect(fnv1a('rentfolio')).toBe(fnv1a('rentfolio'));
    expect(fnv1a('rentfolio')).not.toBe(fnv1a('rentfolio!'));
  });
});

describe('install helpers', () => {
  it('detects iPhone and iPad (including iPadOS desktop mode)', () => {
    expect(isIos({ userAgent: IPHONE_SAFARI })).toBe(true);
    expect(isIos({ userAgent: IPAD_DESKTOP_UA, maxTouchPoints: 5 })).toBe(true);
    expect(isIos({ userAgent: IPAD_DESKTOP_UA, maxTouchPoints: 0 })).toBe(false);
    expect(isIos({ userAgent: ANDROID_CHROME, maxTouchPoints: 5 })).toBe(false);
  });

  it('does not suggest manual installation inside in-app browsers', () => {
    expect(canInstallManuallyOnIos({ userAgent: IPHONE_SAFARI })).toBe(true);
    expect(canInstallManuallyOnIos({ userAgent: `${IPHONE_SAFARI} Instagram 300.0` })).toBe(false);
    expect(canInstallManuallyOnIos({ userAgent: ANDROID_CHROME })).toBe(false);
  });

  it('detects standalone mode on every platform', () => {
    expect(isStandalone({ userAgent: ANDROID_CHROME }, true)).toBe(true);
    expect(isStandalone({ userAgent: IPHONE_SAFARI, standalone: true }, false)).toBe(true);
    expect(isStandalone({ userAgent: IPHONE_SAFARI, standalone: false }, false)).toBe(false);
  });

  it('snoozes the suggestion for a while after dismissing it', () => {
    const now = 1_800_000_000_000;
    expect(isInstallPromptSnoozed(null, now)).toBe(false);
    expect(isInstallPromptSnoozed(now - 1000, now)).toBe(true);
    expect(isInstallPromptSnoozed(now - INSTALL_SNOOZE_MS - 1, now)).toBe(false);
  });

  it('ignores invalid stored timestamps', () => {
    expect(parseDismissedAt(null)).toBeNull();
    expect(parseDismissedAt('abc')).toBeNull();
    expect(parseDismissedAt('-5')).toBeNull();
    expect(parseDismissedAt('1800000000000')).toBe(1_800_000_000_000);
  });
});
