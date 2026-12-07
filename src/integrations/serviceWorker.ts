import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { createPrecacheManifest, SERVICE_WORKER_FILE, type BuildFile } from '../lib/pwa/precache';

const TEMPLATE = new URL('../service-worker/sw.js', import.meta.url);

async function readBuildFiles(root: string): Promise<BuildFile[]> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  return Promise.all(
    entries
      .filter((entry) => entry.isFile())
      .map(async (entry) => {
        const absolute = join(entry.parentPath, entry.name);
        const content = await readFile(absolute);
        return {
          path: relative(root, absolute).split(sep).join('/'),
          hash: createHash('sha256').update(content).digest('hex').slice(0, 16),
        };
      }),
  );
}

/**
 * Generates `sw.js` after the static build, with the list of files to precache and a cache
 * version derived from their content. The service worker is not generated in development.
 */
export function serviceWorker(): AstroIntegration {
  let base = '/';

  return {
    name: 'rentfolio:service-worker',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const manifest = createPrecacheManifest(await readBuildFiles(root), base);
        const template = await readFile(TEMPLATE, 'utf8');
        const source = template
          .replace(/^\/\* global .*\*\/\n/, '')
          .replace('= __PRECACHE_URLS__;', `= ${JSON.stringify(manifest.urls)};`)
          .replace('= __CACHE_VERSION__;', `= ${JSON.stringify(manifest.version)};`);
        if (source.includes('= __PRECACHE_URLS__;') || source.includes('= __CACHE_VERSION__;')) {
          throw new Error('Service worker template placeholders were not replaced.');
        }
        await writeFile(join(root, SERVICE_WORKER_FILE), source);
        logger.info(
          `${SERVICE_WORKER_FILE} generated: ${manifest.urls.length} URLs precached (version ${manifest.version}).`,
        );
      },
    },
  };
}
