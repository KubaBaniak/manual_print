// Wysyłka formularza do API (JSON albo FormData) z typowanym wynikiem. Nie rzuca wyjątków:
// błąd sieci i nieczytelna odpowiedź to zwykłe wartości `{ ok: false }`.
import type { FormsDictionary } from '@/i18n/ui/forms-pl';

/** Kody błędów API (`error`) plus `network` i `unknown`; każdy ma tekst w `forms.api`. */
export type SubmitErrorKey = keyof FormsDictionary['api'];

export type SubmitResult =
  { ok: true } | { ok: false; error: SubmitErrorKey; fields?: Record<string, string> };

const KNOWN_ERRORS: readonly string[] = [
  'bad_request',
  'validation',
  'turnstile',
  'origin',
  'too_large',
  'rate_limited',
  'mail',
  'upload',
  'method',
  'not_found',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toErrorKey(value: unknown): SubmitErrorKey {
  return typeof value === 'string' && KNOWN_ERRORS.includes(value) ? (value as SubmitErrorKey) : 'unknown';
}

function toFields(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  );
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

/** Zamienia treść odpowiedzi API na `SubmitResult` (czysta funkcja, testowana osobno). */
export function parseSubmitBody(body: unknown): SubmitResult {
  if (!isRecord(body)) return { ok: false, error: 'unknown' };
  if (body.ok === true) return { ok: true };
  const fields = toFields(body.fields);
  return fields
    ? { ok: false, error: toErrorKey(body.error), fields }
    : { ok: false, error: toErrorKey(body.error) };
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

/** POST JSON (obiekt) albo `FormData` pod wskazany adres; `fetchImpl` do testów. */
export async function submitForm(
  url: string,
  payload: Record<string, unknown> | FormData,
  fetchImpl: typeof fetch = fetch,
): Promise<SubmitResult> {
  const isJson = !(payload instanceof FormData);
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: isJson ? { 'content-type': 'application/json', accept: 'application/json' } : undefined,
      body: isJson ? JSON.stringify(payload) : payload,
    });
    const result = parseSubmitBody(await readBody(response));
    // 2xx bez `ok: true` to nie sukces.
    return response.ok || !result.ok ? result : { ok: false, error: 'unknown' };
  } catch {
    return { ok: false, error: 'network' };
  }
}
