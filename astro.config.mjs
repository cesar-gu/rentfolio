// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { appleSplashScreens } from './src/integrations/appleSplashScreens';
import { serviceWorker } from './src/integrations/serviceWorker';

export default defineConfig({
  site: 'https://cesar-gu.github.io',
  base: '/rentfolio',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    vue(),
    sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/offline') }),
    appleSplashScreens(),
    // Last: it lists the final build output to precache.
    serviceWorker(),
  ],
  vite: { plugins: [tailwindcss()] },
});
