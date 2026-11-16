// Czysta matematyka rozpasowania płyt w hero (bez DOM): wejście z kursora, palca lub żyroskopu → przesunięcie −1…1.

export interface Offset {
  x: number;
  y: number;
}

/** Podzbiór DOMRect, którego potrzebują obliczenia. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Tilt {
  gamma: number;
  beta: number;
}

export type ReadoutSource = 'cursor' | 'finger' | 'tilt';
export type ReadoutKey = 'registered' | 'misregistered' | ReadoutSource;

export const ZERO: Offset = { x: 0, y: 0 };

/** Pełne rozpasowanie (--mis: 1) odpowiada 0,35 mm, jak w makiecie. */
const MM_PER_UNIT = 0.35;
/** Tyle stopni przechylenia telefonu daje pełne przesunięcie. */
const TILT_RANGE = 25;
/** Poniżej tego przesunięcia odczyt pokazuje tekst bazowy, a nie „płyty podążają za…”. */
const MOVE_THRESHOLD = 0.05;

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

/**
 * Położenie wskaźnika względem środka `anchor`, w jednostkach połowy rozmiaru `span`.
 * Mysz: anchor = nagłówek, span = cała sekcja. Palec: jedno i drugie to nagłówek.
 */
export function pointerOffset(point: Offset, anchor: Box, span: Box): Offset {
  if (span.width <= 0 || span.height <= 0) return ZERO;
  return {
    x: clampUnit((point.x - (anchor.left + anchor.width / 2)) / (span.width / 2)),
    y: clampUnit((point.y - (anchor.top + anchor.height / 2)) / (span.height / 2)),
  };
}

/**
 * Odczyt żyroskopu (gamma/beta liczone względem urządzenia) przeliczony na osie ekranu dla kąta obrotu ekranu
 * (screen.orientation.angle: 0, 90, 180, 270). Przy 0 nic się nie zmienia.
 */
export function screenTilt(tilt: Tilt, angle: number): Tilt {
  switch ((((Math.round(angle / 90) * 90) % 360) + 360) % 360) {
    case 90:
      return { gamma: tilt.beta, beta: -tilt.gamma };
    case 180:
      return { gamma: -tilt.gamma, beta: -tilt.beta };
    case 270:
      return { gamma: -tilt.beta, beta: tilt.gamma };
    default:
      return tilt;
  }
}

/** Przechylenie względem pozycji, w której telefon był przy pierwszym odczycie. */
export function tiltOffset(tilt: Tilt, base: Tilt): Offset {
  return {
    x: clampUnit((tilt.gamma - base.gamma) / TILT_RANGE),
    y: clampUnit((tilt.beta - base.beta) / TILT_RANGE),
  };
}

export function misregistrationMm(active: boolean, offset: Offset): number {
  if (!active) return 0;
  return (1 + Math.hypot(offset.x, offset.y)) * MM_PER_UNIT;
}

export function readoutKey(active: boolean, offset: Offset, source: ReadoutSource): ReadoutKey {
  if (!active) return 'registered';
  return Math.hypot(offset.x, offset.y) >= MOVE_THRESHOLD ? source : 'misregistered';
}

const formatters = new Map<string, Intl.NumberFormat>();

/** „0,35” (pl, de) albo „0.35” (en): zawsze dwa miejsca po przecinku. */
export function formatMm(value: number, lang: string): string {
  let formatter = formatters.get(lang);
  if (!formatter) {
    formatter = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    formatters.set(lang, formatter);
  }
  return formatter.format(value);
}

/** Wstawia liczbę w miejsce `{mm}` w zdaniu ze słownika. */
export function fillReadout(template: string, mm: string): string {
  return template.replace('{mm}', mm);
}
