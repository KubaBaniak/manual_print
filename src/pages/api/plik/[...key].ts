/**
 * `GET /api/plik/<klucz>/` — pobieranie załącznika z formularza wyceny. Strumień z magazynu
 * (`UPLOADS` albo pamięć w dev), zawsze jako załącznik, bez indeksowania i cache'owania.
 * Poza dev/testami brak bindingu R2 to 502 (chyba że `ALLOW_DEV_SERVICES=1`).
 */
import type { APIContext } from 'astro';

import type { EnvSource } from '@/lib/server/env';
import { getEnv } from '@/lib/server/env';
import { jsonError } from '@/lib/server/form-request';
import { isDevRuntime } from '@/lib/server/runtime';
import { cleanKey, createFileStore, type FileStore } from '@/lib/server/uploads';

export const prerender = false;

interface FileOptions {
  env?: EnvSource;
  store?: FileStore;
  /** Wymusza tryb dev/prod w testach (domyślnie `import.meta.env.DEV`). */
  dev?: boolean;
}

function keyFromRequest(request: Request): string {
  const path = new URL(request.url).pathname;
  return cleanKey(path.replace(/^\/api\/plik\/?/, ''));
}

function fileNameOf(key: string): string {
  const name = key.split('/').pop() ?? 'plik';
  return name.replaceAll(/[^\w.-]/g, '-');
}

function resolveStore(options: FileOptions, dev: boolean): FileStore {
  return options.store ?? createFileStore(getEnv(options.env, { dev }), { dev });
}

export async function handleFileRequest(request: Request, options: FileOptions = {}): Promise<Response> {
  const dev = options.dev ?? isDevRuntime();
  const key = keyFromRequest(request);
  if (!key) return jsonError('not_found', 404);

  let store: FileStore;
  try {
    store = resolveStore(options, dev);
  } catch {
    console.error('Pobieranie pliku: magazyn plików niedostępny (sprawdź konfigurację usług).');
    return jsonError('upload', 502);
  }

  const file = await store.get(key).catch(() => null);
  if (!file) return jsonError('not_found', 404);

  return new Response(file.body, {
    status: 200,
    headers: {
      'content-type': file.contentType,
      'content-disposition': `attachment; filename="${fileNameOf(key)}"`,
      'x-robots-tag': 'noindex',
      'cache-control': 'private, no-store',
    },
  });
}

export function GET(context: APIContext): Promise<Response> {
  return handleFileRequest(context.request);
}
