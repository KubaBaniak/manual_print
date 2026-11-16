// Plakietka ISO w hero: data ważności certyfikatu pochodzi z CMS (kolekcja `certyfikaty`).
// Strona jest statyczna, więc ukrywamy plakietkę przy budowaniu, a skrypt w przeglądarce robi to samo
// dla nieświeżej wersji strony.
import type { Lang } from '@/i18n/routes';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Certyfikat jest ważny przez cały dzień `waznyDo` (data z CMS to północ UTC tego dnia).
 * Koniec liczymy w UTC, więc plakietka znika ok. 01:00-02:00 czasu warszawskiego następnego dnia
 * (godzinę lub dwie po północy lokalnej); to świadome uproszczenie.
 */
export function isExpired(validUntil: Date | string | number, now: number = Date.now()): boolean {
  return now >= new Date(validUntil).getTime() + DAY_MS;
}

/** PL i DE: dd.mm.rrrr (jak w makiecie), EN: „5 December 2027”. */
export function formatCertDate(date: Date, lang: Lang): string {
  if (lang === 'en') {
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  const locale = lang === 'de' ? 'de-DE' : 'pl-PL';
  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Ukrywa plakietki, których certyfikat wygasł od czasu zbudowania strony. */
export function initIsoBadge(root: ParentNode = document): void {
  for (const badge of root.querySelectorAll<HTMLElement>('[data-valid-until]')) {
    const validUntil = badge.dataset.validUntil;
    if (validUntil && isExpired(validUntil)) badge.hidden = true;
  }
}
