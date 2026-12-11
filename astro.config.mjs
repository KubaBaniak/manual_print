// @ts-check
import cloudflare from '@astrojs/cloudflare';
import markdoc from '@astrojs/markdoc';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { polishNbsp } from './src/integrations/polish-nbsp.ts';
import { lastModified } from './src/lib/seo/lastmod.ts';

// Panel Keystatic (/keystatic) działa tylko w `npm run dev` (storage: local).
// Produkcyjna edycja przez klienta: patrz docs/plan/model-tresci.md §6.
const isDev = process.argv.includes('dev');
// Vitest (getViteConfig) też ładuje tę konfigurację; adapter Cloudflare nie działa w jego runnerze.
const isTest = process.env.VITEST === 'true';

export default defineConfig({
  site: 'https://www.manualprint.pl',
  // Keystatic wywołuje własne adresy bez końcowego ukośnika, więc w dev 'ignore'.
  // Linki w kodzie zawsze mają ukośnik; build generuje katalogi (/oferta/index.html).
  // 'auto': duży CSS (ok. 113 KB) idzie do osobnego pliku /_astro/*.css (cache immutable w public/_headers),
  // zamiast być doklejany do każdej strony HTML. Małe arkusze (<4 KB) nadal są inline.
  build: { inlineStylesheets: 'auto' },
  trailingSlash: isDev ? 'ignore' : 'always',
  i18n: {
    locales: ['pl', 'en', 'de'],
    defaultLocale: 'pl',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    react(),
    markdoc(),
    sitemap({
      filter: (page) => !page.includes('/keystatic') && !page.includes('/api/'),
      // lastmod z daty ostatniego commita pliku treści strony (src/lib/seo/lastmod.ts).
      serialize: (item) => ({ ...item, lastmod: lastModified(new URL(item.url).pathname) }),
    }),
    polishNbsp(),
    ...(isDev ? [keystatic()] : []),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Małe fonty (*-ext, kilka KB) mają zostać plikami: preload i cache nie działają na data: URI.
    build: { assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined) },
  },
  // Strona jest w całości prerenderowana: obrazy optymalizujemy przy buildzie, bez Cloudflare Images i sesji KV.
  session: false,
  // W dev bez adaptera (zwykły Node): API Keystatic (zapis plików) nie działa w workerd.
  adapter: isDev || isTest ? undefined : cloudflare({ imageService: 'compile' }),
});
