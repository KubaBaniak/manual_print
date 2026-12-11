// Typografia polska: twarda spacja (U+00A0) po jednoliterowych spójnikach i przyimkach (a, i, o, u, w, z),
// żeby nie zostawały na końcu wiersza. Dotyczy wyłącznie tekstu widocznego (węzły tekstowe w <body>).

const NBSP = ' ';
const SINGLE_LETTER = /(?<![\p{L}\p{N}])([aiouwzAIOUWZ]) /gu;

/** Bloki, których zawartości nie ruszamy (kod, skrypty, grafika wektorowa, pola tekstowe), oraz komentarze i tagi. */
const SKIP_OR_TAG =
  /<(script|style|svg|textarea|pre|code|astro-island)\b[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^>"'])*>/giu;

/** Wstawia twarde spacje w jednym węźle tekstowym. */
export function nbspText(text: string): string {
  return text.replaceAll(SINGLE_LETTER, `$1${NBSP}`);
}

function nbspBody(body: string): string {
  let result = '';
  let last = 0;
  for (const match of body.matchAll(SKIP_OR_TAG)) {
    result += nbspText(body.slice(last, match.index)) + match[0];
    last = match.index + match[0].length;
  }
  return result + nbspText(body.slice(last));
}

/** Czy dokument jest polski (`<html lang="pl">`). */
function isPolishHtml(html: string): boolean {
  return /<html\b[^>]*\blang=["']?pl\b/i.test(html.slice(0, 1000));
}

/** Przetwarza dokument HTML: tylko tekst w <body> polskich stron; atrybuty, <head>, skrypty i JSON-LD bez zmian. */
export function nbspHtml(html: string): string {
  if (!isPolishHtml(html)) return html;
  const start = html.search(/<body\b/i);
  if (start === -1) return html;
  return html.slice(0, start) + nbspBody(html.slice(start));
}
