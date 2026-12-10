/**
 * `GET|HEAD /video/hero/<nazwa>.mp4` — film w hero z obsługą `Range` (206). Plik leży w public/media/hero/;
 * Worker czyta go przez binding ASSETS (bez nagłówka Range, czyli w całości) i tnie w src/lib/server/byte-range.ts.
 * W `astro dev` nie ma ASSETS: plik bierzemy z serwera dev (public/). Inne nazwy niż HERO_VIDEO_NAMES → 404.
 */
import type { APIContext } from 'astro';

import { HERO_ASSET_DIR, HERO_VIDEO_NAMES } from '@/lib/hero/hero-media';
import { rangeResponse } from '@/lib/server/byte-range';
import { getEnv } from '@/lib/server/env';
import { isDevRuntime } from '@/lib/server/runtime';

export const prerender = false;

interface AssetsBinding {
  fetch: (request: Request) => Promise<Response>;
}

const CACHE_CONTROL = 'public, max-age=604800';

function isAssetsBinding(value: unknown): value is AssetsBinding {
  return typeof value === 'object' && value !== null && typeof Reflect.get(value, 'fetch') === 'function';
}

function isHeroVideo(name: string | undefined): name is string {
  return HERO_VIDEO_NAMES.some((allowed) => allowed === name);
}

async function loadAsset(assetUrl: URL): Promise<Response | null> {
  const assets = getEnv().ASSETS;
  if (isAssetsBinding(assets)) return assets.fetch(new Request(assetUrl));
  return isDevRuntime() ? fetch(assetUrl) : null;
}

export async function GET({ request, params }: APIContext): Promise<Response> {
  if (!isHeroVideo(params.name)) return new Response('Not found', { status: 404 });
  const asset = await loadAsset(new URL(`${HERO_ASSET_DIR}${params.name}.mp4`, request.url));
  if (!asset?.ok) return new Response('Not found', { status: 404 });
  const headers = new Headers({ 'Content-Type': 'video/mp4', 'Cache-Control': CACHE_CONTROL });
  const etag = asset.headers.get('ETag');
  if (etag) headers.set('ETag', etag);
  return rangeResponse(await asset.arrayBuffer(), request.headers.get('Range'), {
    headers,
    head: request.method === 'HEAD',
  });
}

export const HEAD = GET;
