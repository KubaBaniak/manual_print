// Data artykułu w języku strony („17 listopada 2026”). UTC, żeby data z frontmattera nie przesuwała się o dzień.
const LOCALES = { pl: 'pl-PL', en: 'en-GB', de: 'de-DE' } as const;

export function formatDate(date: Date, lang: keyof typeof LOCALES): string {
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
