/**
 * Magazyn plików z formularza wyceny. W Workerze korzysta z bindingu R2 `UPLOADS`, w dev i testach
 * z pamięci procesu (z logiem). Poza dev/testami brak bindingu jest błędem (chyba że deploy
 * podglądowy ustawi `ALLOW_DEV_SERVICES=1`). Klucz obiektu to `<uuid>/<bezpieczna-nazwa>`,
 * a link do pobrania buduje `buildFileUrl` (adres `/api/plik/<klucz>/`).
 */

import { devServicesAllowed } from '@/lib/server/runtime';

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

const ALLOWED_EXTENSIONS = ['.pdf', '.zip', '.ai', '.indd', '.jpg', '.png'];
const FALLBACK_NAME = 'plik';
const DEFAULT_CONTENT_TYPE = 'application/octet-stream';

const CONTENT_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.ai': 'application/postscript',
  '.indd': 'application/octet-stream',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

interface StoredFile {
  body: ReadableStream<Uint8Array>;
  contentType: string;
}

export interface FileStore {
  /** Zapisuje `Blob`/`File` bez kopiowania (R2 przyjmuje Blob; magazyn dev buforuje). */
  put(key: string, file: Blob, contentType: string): Promise<void>;
  get(key: string): Promise<StoredFile | null>;
  /** Usuwa obiekt (sprzątanie po nieudanej wysyłce maila). */
  delete(key: string): Promise<void>;
}

interface R2ObjectBodyLike {
  body: ReadableStream<Uint8Array> | null;
  httpMetadata?: { contentType?: string };
}

interface R2BucketLike {
  put(key: string, value: Blob, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
  delete(key: string): Promise<unknown>;
}

interface MemoryEntry {
  data: Uint8Array;
  contentType: string;
}

const memory = new Map<string, MemoryEntry>();

function isBucket(value: unknown): value is R2BucketLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { put?: unknown }).put === 'function' &&
    typeof (value as { get?: unknown }).get === 'function' &&
    typeof (value as { delete?: unknown }).delete === 'function'
  );
}

function toStream(data: Uint8Array): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(data);
      controller.close();
    },
  });
}

function memoryStore(): FileStore {
  return {
    async put(key, file, contentType) {
      const data = new Uint8Array(await file.arrayBuffer());
      memory.set(key, { data, contentType });
      console.warn(`[uploads:dev] zapisano ${key} (${data.byteLength} B)`);
    },
    async get(key) {
      const entry = memory.get(key);
      if (!entry) return null;
      return { body: toStream(entry.data), contentType: entry.contentType };
    },
    async delete(key) {
      memory.delete(key);
    },
  };
}

export interface FileStoreOptions {
  /** Wymusza tryb dev/prod w testach (domyślnie `import.meta.env.DEV`). */
  dev?: boolean;
}

/**
 * Binding R2, jeśli jest podany. Bez bindingu: pamięć procesu tylko w dev/testach albo z
 * `ALLOW_DEV_SERVICES=1`; inaczej rzucamy błąd (endpoint zamienia go na 502 `upload`).
 */
export function createFileStore(
  env: { UPLOADS?: unknown; ALLOW_DEV_SERVICES?: string } = {},
  options: FileStoreOptions = {},
): FileStore {
  const bucket = env.UPLOADS;
  if (!isBucket(bucket)) {
    if (!devServicesAllowed(env, options.dev)) {
      throw new Error('Brak bindingu R2 UPLOADS (poza dev wymaga ALLOW_DEV_SERVICES=1).');
    }
    return memoryStore();
  }
  return {
    async put(key, file, contentType) {
      await bucket.put(key, file, { httpMetadata: { contentType } });
    },
    async get(key) {
      const object = await bucket.get(key);
      if (!object?.body) return null;
      return {
        body: object.body,
        contentType: object.httpMetadata?.contentType ?? DEFAULT_CONTENT_TYPE,
      };
    },
    async delete(key) {
      await bucket.delete(key);
    },
  };
}

function extensionOf(name: string): string {
  const index = name.lastIndexOf('.');
  return index === -1 ? '' : name.slice(index).toLowerCase();
}

/** Dozwolone rozszerzenia: `.pdf .zip .ai .indd .jpg .png` (wielkość liter bez znaczenia). */
export function isAllowedFileName(name: string): boolean {
  const extension = extensionOf(name);
  return ALLOWED_EXTENSIONS.some((allowed) => allowed === extension);
}

function contentTypeOf(name: string): string {
  return CONTENT_TYPES[extensionOf(name)] ?? DEFAULT_CONTENT_TYPE;
}

/** Usuwa katalogi i znaki spoza `[\w.-]`, zachowując rozszerzenie (małymi literami). */
export function sanitizeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  const stem = dot > 0 ? base.slice(0, dot) : base;
  const extension = dot > 0 ? base.slice(dot) : '';
  const safeStem = stem
    .normalize('NFKD')
    .replaceAll(/[̀-ͯ]/g, '')
    .replaceAll(/[^\w-]+/g, '-')
    .replaceAll(/^-+|-+$/g, '');
  const safeExtension = /^\.[\w-]+$/.test(extension) ? extension.toLowerCase() : '';
  return `${safeStem || FALLBACK_NAME}${safeExtension}`;
}

export type SaveUploadResult = { ok: true; key: string } | { ok: false; reason: 'too_large' | 'type' };

/** Sprawdza rozmiar i rozszerzenie, a potem zapisuje plik pod losowym kluczem (bez kopiowania). */
export async function saveUpload(store: FileStore, file: File): Promise<SaveUploadResult> {
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, reason: 'too_large' };
  if (!isAllowedFileName(file.name)) return { ok: false, reason: 'type' };
  const key = `${crypto.randomUUID()}/${sanitizeFileName(file.name)}`;
  await store.put(key, file, contentTypeOf(file.name));
  return { ok: true, key };
}

/** Klucz z adresu/przekazany dalej: bez wiodących i końcowych ukośników. */
export function cleanKey(key: string): string {
  return key.split('/').filter(Boolean).join('/');
}

/** `<origin>/api/plik/<klucz>/` — z końcowym ukośnikiem, jak wszystkie linki wewnętrzne. */
export function buildFileUrl(origin: string, key: string): string {
  const base = origin.replaceAll(/\/+$/g, '');
  const path = cleanKey(key).split('/').filter(Boolean).map(encodeURIComponent).join('/');
  return `${base}/api/plik/${path}/`;
}
