import type { APIRoute } from 'astro';
import { buildWebManifest } from '@/lib/pwa/manifest';
import { withBase } from '@/lib/site';

/** Web App Manifest, generated so its URLs always follow the configured `base`. */
export const GET: APIRoute = () =>
  new Response(JSON.stringify(buildWebManifest(withBase), null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
