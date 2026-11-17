/**
 * Wspólne helpery endpointów formularzy: odpowiedzi JSON, sprawdzanie Origin, limity rozmiaru,
 * adres klienta i zamiana błędów zod na `fields`. Odpowiedzi błędów nigdy nie ujawniają wnętrzności:
 * schema to `{ ok: false, error, fields? }`.
 */

import type { ZodError } from 'zod';

export type ApiError =
  | 'bad_request'
  | 'validation'
  | 'turnstile'
  | 'origin'
  | 'too_large'
  | 'mail'
  | 'upload'
  | 'method'
  | 'not_found';

/** Limit treści JSON formularza kontaktowego (multipart wyceny ma własny limit). */
export const MAX_JSON_BYTES = 64 * 1024;
/** Zapas na granice pól multipart i pole `dane` przy pliku do 50 MB. */
export const MAX_FORM_OVERHEAD_BYTES = 1024 * 1024;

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

function isDev(): boolean {
  return import.meta.env.DEV === true;
}

/**
 * `Origin` musi wskazywać ten sam host co żądanie. Brak nagłówka akceptujemy tylko w dev/testach
 * (przeglądarki zawsze wysyłają go przy POST, a żądania spoza przeglądarki go nie mają).
 */
export function isSameOrigin(request: Request, allowMissing = isDev()): boolean {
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

export function exceedsContentLength(request: Request, limit: number): boolean {
  const raw = request.headers.get('content-length');
  if (!raw) return false;
  const length = Number(raw);
  return Number.isFinite(length) && length > limit;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Honeypot: niepuste `website` oznacza bota (obsługę „cicho” robi endpoint). */
export function hasHoneypot(body: Record<string, unknown>): boolean {
  const value = body.website;
  return typeof value === 'string' && value.length > 0;
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}
