/**
 * Pure helpers used at build time to decide which files of the static build the service worker
 * precaches so the site works offline.
 */

/** A file of the build output: path relative to the output directory (POSIX) and content hash. */
export interface BuildFile {
  path: string;
  hash: string;
}

export interface PrecacheManifest {
  /** Absolute URL paths (including the base) to precache. */
  urls: string[];
  /** Changes whenever any precached file changes; used to name the cache. */
  version: string;
}

/** Name of the generated service worker file, at the root of the build output. */
export const SERVICE_WORKER_FILE = 'sw.js';

const PRECACHED_EXTENSIONS = /\.(?:html|css|js|webmanifest|svg|png|woff2)$/;

/** Files that the offline app never requests (crawlers, social networks, iOS install). */
const EXCLUDED_FILES = [
  /^og-image\./,
  /^sitemap.*\.xml$/,
  /^robots\.txt$/,
  /\.map$/,
  // iOS launch screens: read by iOS when installing, never requested by the page.
  /^splash\//,
];

/**
 * Only the Latin font subsets are precached: they cover Spanish. The rest (Cyrillic, Greek…) are
 * downloaded and cached on demand thanks to `unicode-range`.
 */
const FONT_SUBSET = /\/inter-(?<subset>[a-z-]+?)-wght-normal\.[\w-]+\.woff2$/;
const PRECACHED_FONT_SUBSETS = new Set(['latin', 'latin-ext']);

/** Decides whether a build file must be precached. */
export function shouldPrecache(path: string): boolean {
  if (path === SERVICE_WORKER_FILE) return false;
  if (!PRECACHED_EXTENSIONS.test(path)) return false;
  if (EXCLUDED_FILES.some((pattern) => pattern.test(path))) return false;
  const font = FONT_SUBSET.exec(`/${path}`);
  if (font) return PRECACHED_FONT_SUBSETS.has(font.groups?.subset ?? '');
  return true;
}

/** Normalizes an Astro `base` (`/rentfolio`, `/rentfolio/`, `/`) to a path ending in `/`. */
export function normalizeBase(base: string): string {
  const trimmed = base.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

/**
 * Converts a build file path into the URL the browser requests. Directory indexes are requested
 * with a trailing slash (`calculadora/index.html` → `/base/calculadora/`).
 */
export function toPrecacheUrl(path: string, base: string): string {
  const prefix = normalizeBase(base);
  const url = path === 'index.html' ? '' : path.replace(/(^|\/)index\.html$/, '$1');
  return `${prefix}${url}`;
}

/** 32-bit FNV-1a hash, rendered in base 36. Enough to detect changes, not for security. */
export function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Builds the list of URLs to precache and a version derived from their content. */
export function createPrecacheManifest(files: BuildFile[], base: string): PrecacheManifest {
  const selected = files
    .filter((file) => shouldPrecache(file.path))
    .sort((a, b) => a.path.localeCompare(b.path));
  return {
    urls: selected.map((file) => toPrecacheUrl(file.path, base)),
    version: fnv1a(selected.map((file) => `${file.path}:${file.hash}`).join('|')),
  };
}
