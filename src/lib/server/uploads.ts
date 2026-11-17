/**
 * Magazyn plików z formularza wyceny. W Workerze korzysta z bindingu R2 `UPLOADS`, w dev i testach
 * z pamięci procesu (z logiem). Klucz obiektu to `<uuid>/<bezpieczna-nazwa>`, a link do pobrania
 * buduje `buildFileUrl` (adres `/api/plik/<klucz>/`).
 */

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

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
  put(key: string, file: { data: Uint8Array; contentType: string }): Promise<void>;
  get(key: string): Promise<StoredFile | null>;
}

interface R2ObjectBodyLike {
  body: ReadableStream<Uint8Array> | null;
  httpMetadata?: { contentType?: string };
}

interface R2BucketLike {
  put(key: string, value: Uint8Array, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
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
    typeof (value as { get?: unknown }).get === 'function'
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
    async put(key, file) {
      memory.set(key, { data: file.data, contentType: file.contentType });
      console.warn(`[uploads:dev] zapisano ${key} (${file.data.byteLength} B)`);
    },
    async get(key) {
      const entry = memory.get(key);
      if (!entry) return null;
      return { body: toStream(entry.data), contentType: entry.contentType };
    },
  };
}

/** Binding R2, jeśli jest podany; inaczej pamięć procesu (dev/testy). */
export function createFileStore(env: { UPLOADS?: unknown } = {}): FileStore {
  const bucket = env.UPLOADS;
  if (!isBucket(bucket)) return memoryStore();
  return {
    async put(key, file) {
      await bucket.put(key, file.data, { httpMetadata: { contentType: file.contentType } });
    },
    async get(key) {
      const object = await bucket.get(key);
      if (!object?.body) return null;
      return {
        body: object.body,
        contentType: object.httpMetadata?.contentType ?? DEFAULT_CONTENT_TYPE,
      };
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

export interface UploadFile {
  name: string;
  size: number;
  data: Uint8Array;
}

export type SaveUploadResult = { ok: true; key: string } | { ok: false; reason: 'too_large' | 'type' };

/** Sprawdza rozmiar i rozszerzenie, a potem zapisuje plik pod losowym kluczem. */
export async function saveUpload(store: FileStore, file: UploadFile): Promise<SaveUploadResult> {
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, reason: 'too_large' };
  if (!isAllowedFileName(file.name)) return { ok: false, reason: 'type' };
  const key = `${crypto.randomUUID()}/${sanitizeFileName(file.name)}`;
  await store.put(key, { data: file.data, contentType: contentTypeOf(file.name) });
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
