// Szacowany czas czytania artykułu z surowej treści Markdoc (ok. 200 słów na minutę, minimum 1).
const WORDS_PER_MINUTE = 200;

export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
