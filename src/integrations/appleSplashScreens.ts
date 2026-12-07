import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import sharp from 'sharp';
import { buildSplashScreens, splashSvg } from '../lib/pwa/splash';

/**
 * Renders the iOS launch screens (`apple-touch-startup-image`) into the build output, so the
 * PNGs do not need to live in the repository. Not generated in development.
 */
export function appleSplashScreens(): AstroIntegration {
  return {
    name: 'rentfolio:apple-splash-screens',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const screens = buildSplashScreens();
        await mkdir(dirname(join(root, screens[0]?.path ?? '')), { recursive: true });
        await Promise.all(
          screens.map((screen) =>
            sharp(Buffer.from(splashSvg(screen)))
              .png({ compressionLevel: 9, palette: true })
              .toFile(join(root, screen.path)),
          ),
        );
        logger.info(`${screens.length} iOS launch screens generated.`);
      },
    },
  };
}
