/**
 * Wspólne helpery endpointów formularzy: odpowiedzi JSON, sprawdzanie Origin, czytanie ciała
 * z twardym limitem bajtów, adres klienta i zamiana błędów zod na `fields`. Odpowiedzi błędów
 * nigdy nie ujawniają wnętrzności: schema to `{ ok: false, error, fields? }`.
 */

import type { ZodError } from 'zod';

import { isDevRuntime } from '@/lib/server/runtime';

export type ApiError =
  | 'bad_request'
  | 'validation'
  | 'turnstile'
  | 'origin'
  | 'too_large'
  | 'rate_limited'
  | 'mail'
  | 'upload'
  | 'method'
  | 'not_found';

/** Limit ciała JSON formularza kontaktowego (nie ufamy `Content-Length`). */
export const MAX_CONTACT_BYTES = 32 * 1024;
/** Limit pola `dane` (JSON) w multipart formularza wyceny. */
export const MAX_JSON_FIELD_BYTES = 64 * 1024;

export type BodyRead = { ok: true; data: Uint8Array } | { ok: false; reason: 'too_large' | 'error' };

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export function jsonOk(): Response {
  return jsonResponse({ ok: true }, 200);
}

export function jsonError(error: ApiError, status: number, fields?: Record<string, string>): Response {
  return jsonResponse(fields ? { ok: false, error, fields } : { ok: false, error }, status);
}

export function jsonMethodNotAllowed(): Response {
  return jsonError('method', 405);
}

/** Błąd odczytu ciała: 413 dla przekroczonego limitu, 400 dla uszkodzonego strumienia. */
export function bodyError(read: Extract<BodyRead, { ok: false }>): Response {
  return read.reason === 'too_large' ? jsonError('too_large', 413) : jsonError('bad_request', 400);
}

/** Pierwszy komunikat błędu dla każdego pola (komunikaty to klucze tłumaczeń, np. `mail.invalid`). */
export function fieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const name = issue.path[0];
    if (name === undefined) continue;
    fields[String(name)] ??= issue.message;
  }
  return fields;
}

/**
 * `Origin` musi wskazywać ten sam host co żądanie. Brak nagłówka akceptujemy tylko w dev/testach
 * (przeglądarki zawsze wysyłają go przy POST, a żądania spoza przeglądarki go nie mają).
 */
export function isSameOrigin(request: Request, allowMissing = isDevRuntime()): boolean {
  const origin = request.headers.get('origin')?.trim();
  if (!origin) return allowMissing;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function clientIp(request: Request): string | undefined {
  const value = request.headers.get('cf-connecting-ip')?.trim();
  return value ? value : undefined;
}

function concatChunks(chunks: Uint8Array[], total: number): Uint8Array {
  const data = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return data;
}

/**
 * Czyta ciało żądania i przerywa po przekroczeniu `limit` bajtów. Nie korzysta z `Content-Length`,
 * bo klient może go pominąć albo skłamać (np. wysyłając ciało chunked).
 */
export async function readBodyLimited(request: Request, limit: number): Promise<BodyRead> {
  const stream = request.body;
  if (!stream) return { ok: true, data: new Uint8Array() };
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return { ok: false, reason: 'too_large' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: 'error' };
  } finally {
    reader.releaseLock();
  }
  return { ok: true, data: concatChunks(chunks, total) };
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseJsonObject(data: Uint8Array): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(data));
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** `Response` wymaga `ArrayBuffer`; nasze `concatChunks` tworzy dokładny bufor bez kopiowania. */
function toArrayBuffer(data: Uint8Array): ArrayBuffer {
  const exact =
    data.byteOffset === 0 && data.byteLength === data.buffer.byteLength && data.buffer instanceof ArrayBuffer;
  return exact ? data.buffer : new Uint8Array(data).buffer;
}

/** Parsuje multipart z już ograniczonego ciała (nie czytamy strumienia drugi raz bez limitu). */
export async function parseFormData(data: Uint8Array, contentType: string | null): Promise<FormData | null> {
  if (!contentType) return null;
  try {
    const body = toArrayBuffer(data);
    return await new Response(body, { headers: { 'content-type': contentType } }).formData();
  } catch {
    return null;
  }
}

/** Honeypot: niepuste `website` oznacza bota (obsługę „cicho” robi endpoint). */
export function hasHoneypot(body: Record<string, unknown>): boolean {
  const value = body.website;
  return typeof value === 'string' && value.length > 0;
}
