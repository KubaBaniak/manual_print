// Oś gramatur ze wzornika papierów: skala logarytmiczna, żeby 50, 60 i 80 g/m² nie zlewały się w jeden punkt.
// Pasma i kreski liczy ta sama funkcja pozycji, więc zawsze leżą w zgodzie ze skalą.
import type { GsmRange } from '@/lib/papers/paper-view';

const AXIS_MIN = 50;
const AXIS_MAX = 450;
/** Margines po obu stronach osi w %, żeby skrajne kreski i podpisy nie wychodziły poza ramkę. */
const PAD = 3;

export const MARKS: readonly number[] = [50, 60, 80, 120, 140, 200, 300, 450];

export type BandKey = 'instructions' | 'covers' | 'board';
export const BANDS: readonly (GsmRange & { key: BandKey })[] = [
  { key: 'instructions', from: 50, to: 80 },
  { key: 'covers', from: 120, to: 300 },
  { key: 'board', from: 300, to: 450 },
];

/** Pozycja gramatury na osi w % szerokości (PAD…100-PAD). */
export function axisPosition(gsm: number): number {
  const ratio = Math.log(gsm / AXIS_MIN) / Math.log(AXIS_MAX / AXIS_MIN);
  return PAD + (100 - 2 * PAD) * ratio;
}

/** Lewa krawędź i szerokość pasma w %. */
export function bandSpan({ from, to }: GsmRange): { left: number; width: number } {
  const left = axisPosition(from);
  return { left, width: axisPosition(to) - left };
}

/** Grubość i długość kreski w px: im cięższy papier, tym grubsza i dłuższa. */
export function tickSize(gsm: number): { thickness: number; length: number } {
  return { thickness: Math.round((1 + gsm / 55) * 10) / 10, length: Math.round(22 + gsm / 5) };
}

/** Czy kreska leży w zakresie wybranego papieru (obustronnie domknięty). */
export function isTickOn(gsm: number, range: GsmRange | null): boolean {
  return range !== null && gsm >= range.from && gsm <= range.to;
}
