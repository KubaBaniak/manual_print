// Raster CMYK dla lupy w hero (makieta wariantu 6): czyste funkcje, bez DOM.
// Każda farba ma własną siatkę punktów obróconą o kąt rastra; wielkość punktu zależy od pokrycia farbą.

export interface Screen {
  /** Indeks kanału w wyniku `separate` (C, M, Y, K). */
  channel: 0 | 1 | 2 | 3;
  color: string;
  /** Kąt rastra w stopniach, taki sam jak w podpisie pod zdjęciem. */
  angle: number;
}

/** Kolejność druku jak w makiecie: żółty pod spodem, czarny na wierzchu. */
export const SCREENS: readonly Screen[] = [
  { channel: 2, color: '#FFF200', angle: 0 },
  { channel: 1, color: '#EC008C', angle: 75 },
  { channel: 0, color: '#00AEEF', angle: 15 },
  { channel: 3, color: '#231F25', angle: 45 },
];

/** Powiększenie lupy; ta sama liczba stoi w etykiecie `lensTag` w słownikach. */
const ZOOM = 4;
/** Odstęp punktów rastra w lupie, w px CSS. */
export const CELL = 6.5;
const MIN_COVERAGE = 0.04;
const DOT_GAIN = 1.2;

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Mapa pokrycia farbami: 4 bajty (C, M, Y, K) na piksel, `scale` pikseli mapy na 1 px CSS zdjęcia. */
export interface InkMap extends Size {
  data: Uint8Array;
  scale: number;
}

/** Rozbarwia piksele RGBA na CMYK (0–255). Liczone raz na rozmiar zdjęcia, nie co klatkę. */
export function separate(rgba: Uint8ClampedArray): Uint8Array {
  const inks = new Uint8Array(rgba.length);
  for (let offset = 0; offset < rgba.length; offset += 4) {
    const r = rgba[offset] ?? 0;
    const g = rgba[offset + 1] ?? 0;
    const b = rgba[offset + 2] ?? 0;
    const max = Math.max(r, g, b);
    inks[offset + 3] = 255 - max;
    // Czysta czerń: same K, bez dzielenia przez zero.
    if (max === 0) continue;
    inks[offset] = Math.round(((max - r) / max) * 255);
    inks[offset + 1] = Math.round(((max - g) / max) * 255);
    inks[offset + 2] = Math.round(((max - b) / max) * 255);
  }
  return inks;
}

/** Promień punktu dla pokrycia 0–1. Pole punktu rośnie liniowo z pokryciem; bardzo jasne miejsca zostają puste. */
export function dotRadius(coverage: number, cell = CELL): number {
  if (coverage < MIN_COVERAGE) return 0;
  return cell * 0.5 * Math.sqrt(coverage) * DOT_GAIN;
}

/**
 * Środki punktów jednej farby w kole lupy o średnicy `size`: siatka kwadratowa obrócona wokół środka lupy.
 * Zwraca pary x, y w px CSS. Liczone raz na rozmiar lupy.
 */
export function screenLattice(angle: number, size: number, cell = CELL): Float32Array {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const half = size / 2;
  const reach = Math.ceil(half / cell) + 1;
  const limit = (half + cell) ** 2;
  const points: number[] = [];
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      const dx = (i * cos - j * sin) * cell;
      const dy = (i * sin + j * cos) * cell;
      if (dx * dx + dy * dy <= limit) points.push(half + dx, half + dy);
    }
  }
  return Float32Array.from(points);
}

/**
 * Prostokąt, w którym trzeba narysować cały obraz, żeby wypełnił `box` jak `object-fit: cover` (wyśrodkowany).
 * Liczy się tylko proporcja `natural`, więc nie szkodzi, że przeglądarki różnie podają wymiary obrazu ze srcset.
 */
export function coverRect(natural: Size, box: Size): Point & Size {
  const scale = Math.max(box.width / natural.width, box.height / natural.height);
  const width = natural.width * scale;
  const height = natural.height * scale;
  return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}

/**
 * Indeks piksela mapy pod punktem lupy albo -1 poza zdjęciem.
 * `dot` to pozycja w lupie względem jej środka, `centre` to środek lupy na zdjęciu (px CSS).
 */
export function inkOffset(map: InkMap, centre: Point, dot: Point): number {
  const x = Math.round((centre.x + dot.x / ZOOM) * map.scale);
  const y = Math.round((centre.y + dot.y / ZOOM) * map.scale);
  if (x < 0 || y < 0 || x >= map.width || y >= map.height) return -1;
  return (y * map.width + x) * 4;
}

/** Środek lupy trzymamy w 2–98% zdjęcia, jak w makiecie. */
export function clampToStage(point: Point, rect: Point & Size): Point {
  const x = Math.min(0.98, Math.max(0.02, (point.x - rect.x) / rect.width));
  const y = Math.min(0.98, Math.max(0.02, (point.y - rect.y) / rect.height));
  return { x: x * rect.width, y: y * rect.height };
}
