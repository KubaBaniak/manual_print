// Integracja Astro: po buildzie wstawia twarde spacje po jednoliterowych słowach w polskich stronach (dist, *.html).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import type { AstroIntegration } from 'astro';

// eslint-disable-next-line no-restricted-imports -- config Astro nie zna aliasu `@/`
import { nbspHtml } from '../lib/typography/nbsp';

async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return htmlFiles(path);
      return entry.name.endsWith('.html') ? [path] : [];
    }),
  );
  return nested.flat();
}

export function polishNbsp(): AstroIntegration {
  return {
    name: 'polish-nbsp',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        let changed = 0;
        for (const file of await htmlFiles(fileURLToPath(dir))) {
          const html = await readFile(file, 'utf8');
          const result = nbspHtml(html);
          if (result === html) continue;
          await writeFile(file, result);
          changed += 1;
        }
        logger.info(`Twarde spacje: zmieniono ${changed} plików HTML`);
      },
    },
  };
}
