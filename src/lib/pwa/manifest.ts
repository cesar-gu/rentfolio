import { SITE } from '@/lib/site';

/** Subset of the Web App Manifest spec used by Rentfolio. */
export interface WebManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: 'any' | 'maskable' | 'monochrome';
}

export interface WebManifestShortcut {
  name: string;
  short_name?: string;
  description?: string;
  url: string;
  icons?: WebManifestIcon[];
}

export interface WebManifest {
  id: string;
  name: string;
  short_name: string;
  description: string;
  lang: string;
  dir: 'ltr' | 'rtl' | 'auto';
  start_url: string;
  scope: string;
  display: 'standalone' | 'fullscreen' | 'minimal-ui' | 'browser';
  orientation?: string;
  background_color: string;
  theme_color: string;
  categories?: string[];
  prefer_related_applications?: boolean;
  icons: WebManifestIcon[];
  shortcuts?: WebManifestShortcut[];
}

/** Background shown by Android on the launch splash screen (matches `bg-slate-50`). */
export const MANIFEST_BACKGROUND_COLOR = '#f8fafc';

/**
 * Builds the Web App Manifest.
 *
 * @param resolve Turns a site-relative path into a public URL path (usually `withBase`).
 */
export function buildWebManifest(resolve: (path: string) => string): WebManifest {
  const icon192 = { src: resolve('/icon-192.png'), sizes: '192x192', type: 'image/png' };

  return {
    id: resolve('/'),
    name: `${SITE.name} · Calculadora de rentabilidad inmobiliaria`,
    short_name: SITE.name,
    description:
      'Calcula la rentabilidad bruta, neta, cashflow y ROCE de tu inversión inmobiliaria.',
    lang: SITE.lang,
    dir: 'ltr',
    start_url: resolve('/'),
    scope: resolve('/'),
    display: 'standalone',
    background_color: MANIFEST_BACKGROUND_COLOR,
    theme_color: SITE.themeColor,
    categories: ['finance', 'business', 'utilities'],
    prefer_related_applications: false,
    icons: [
      { ...icon192, purpose: 'any' },
      { src: resolve('/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: resolve('/icon-maskable-192.png'),
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: resolve('/icon-maskable-512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      { src: resolve('/favicon.svg'), sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
    shortcuts: [
      {
        name: 'Calculadora de rentabilidad',
        short_name: 'Calculadora',
        description: 'Calcula la rentabilidad de una vivienda en alquiler.',
        url: resolve('/calculadora/'),
        icons: [icon192],
      },
      {
        name: 'Preguntas frecuentes',
        short_name: 'FAQ',
        url: resolve('/preguntas-frecuentes/'),
        icons: [icon192],
      },
    ],
  };
}
