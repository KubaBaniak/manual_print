// Pasek ważności certyfikatu ISO: ułamek upływu ważności i pozostałe miesiące (czysta logika, bez DOM).
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_MS = DAY_MS * 30.44;

/** Ułamek 0..1 upływu ważności: (teraz − wydanie) / (koniec − wydanie). Koniec liczymy do końca dnia `to`. */
export function validityFraction(from: number, to: number, now: number = Date.now()): number {
  const span = to + DAY_MS - from;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (now - from) / span));
}

/** Pozostałe miesiące (zaokrąglone, nie mniej niż 0). */
export function monthsLeft(to: number, now: number = Date.now()): number {
  return Math.max(0, Math.round((to + DAY_MS - now) / MONTH_MS));
}

/** Podstawia liczbę w szablonie z tekstów interfejsu, np. „jeszcze {n} mies.”. */
export function fillMonths(template: string, months: number): string {
  return template.replace('{n}', String(months));
}
