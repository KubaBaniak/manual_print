/**
 * `GET /api/plik/<klucz>/` — pobieranie załącznika z formularza wyceny. Strumień z magazynu
 * (`UPLOADS` albo pamięć w dev), zawsze jako załącznik, bez indeksowania i cache'owania.
 */
import type { APIContext } from 'astro';

import type { EnvSource } from '@/lib/server/env';
import { getEnv } from '@/lib/server/env';
import { jsonError } from '@/lib/server/form-request';
import { cleanKey, createFileStore, type FileStore } from '@/lib/server/uploads';

export const prerender = false;

interface FileOptions {
  env?: EnvSource;
  store?: FileStore;
}

function keyFromRequest(request: Request): string {
  const path = new URL(request.url).pathname;
  return cleanKey(path.replace(/^\/api\/plik\/?/, ''));
}

function fileNameOf(key: string): string {
  const name = key.split('/').pop() ?? 'plik';
  return name.replaceAll(/[^\w.-]/g, '-');
}

export async function handleFileRequest(request: Request, options: FileOptions = {}): Promise<Response> {
  const key = keyFromRequest(request);
  if (!key) return jsonError('not_found', 404);

  const store = options.store ?? createFileStore(getEnv(options.env));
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
