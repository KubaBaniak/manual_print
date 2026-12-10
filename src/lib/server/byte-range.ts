/**
 * Odpowiedzi na zapytania `Range` (206 Partial Content) dla filmu w hero.
 * Cloudflare Workers Static Assets odpowiada na `Range` pełnym plikiem (200), a Safari/iOS bez 206 nie odtwarza wideo
 * (https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Endpoint src/pages/video/hero/[file].ts
 * czyta plik z ASSETS i tnie go tutaj. Semantyka jak w Express `send`: jeden zakres → 206, wiele zakresów lub błędna
 * składnia → pełny plik 200, zakres poza plikiem → 416.
 */

interface ByteRange {
  start: number;
  end: number;
}

/** null = zignoruj nagłówek i oddaj cały plik; 'unsatisfiable' = 416. */
export type RangeResult = ByteRange | 'unsatisfiable' | null;

const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;

function suffixRange(length: number, size: number): RangeResult {
  if (length === 0) return 'unsatisfiable';
  return { start: Math.max(0, size - length), end: size - 1 };
}

/** Zakres z początkiem: „bytes=500-” albo „bytes=500-999” (koniec przycięty do rozmiaru pliku). */
function startRange(rawStart: string, rawEnd: string, size: number): RangeResult {
  const start = Number(rawStart);
  if (start >= size) return 'unsatisfiable';
  const end = rawEnd === '' ? size - 1 : Math.min(Number(rawEnd), size - 1);
  return end < start ? null : { start, end };
}

export function parseRange(header: string | null, size: number): RangeResult {
  const match = header?.trim().match(SINGLE_RANGE);
  if (!match) return null;
  const [, rawStart = '', rawEnd = ''] = match;
  if (rawStart === '') return rawEnd === '' ? null : suffixRange(Number(rawEnd), size);
  return startRange(rawStart, rawEnd, size);
}

interface RangeResponseOptions {
  /** Nagłówki skopiowane do odpowiedzi (Content-Type, Cache-Control, ETag…). */
  headers: Headers;
  /** HEAD: te same nagłówki, bez treści. */
  head?: boolean;
}

/** Odpowiedź 200/206/416 dla całego pliku `body` i nagłówka `Range` z zapytania. */
export function rangeResponse(
  body: ArrayBuffer,
  range: string | null,
  options: RangeResponseOptions,
): Response {
  const size = body.byteLength;
  const headers = new Headers(options.headers);
  headers.set('Accept-Ranges', 'bytes');
  const parsed = parseRange(range, size);
  if (parsed === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  const { start, end } = parsed ?? { start: 0, end: size - 1 };
  if (parsed) headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  const chunk = options.head ? null : body.slice(start, end + 1);
  return new Response(chunk, { status: parsed ? 206 : 200, headers });
}
