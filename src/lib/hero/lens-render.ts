// Rysowanie lupy z rastrem CMYK na <canvas>. Piksele bierzemy z już wczytanego <img> (bez drugiego pobrania),
// rozbarwiamy raz na rozmiar zdjęcia, a co klatkę rysujemy tylko punkty widoczne w lupie.
import {
  coverRect,
  dotRadius,
  inkOffset,
  SCREENS,
  screenLattice,
  separate,
  type InkMap,
  type Point,
  type Size,
} from '@/lib/hero/halftone';

const MAX_DPR = 2;
const FULL_CIRCLE = Math.PI * 2;

export interface LensView {
  map: InkMap;
  /** Średnica lupy w px CSS. */
  size: number;
  dpr: number;
  /** Siatki punktów w kolejności SCREENS. */
  lattices: Float32Array[];
}

/**
 * Czyta piksele zdjęcia w rozdzielczości 1 px CSS (punkty lupy próbkują co ok. 1,6 px, więc więcej nie trzeba;
 * ostrzejszy oryginał od klienta niczego tu nie zmienia). Zwraca null, gdy obraz nie jest gotowy albo canvas
 * jest zablokowany (obraz z innej domeny).
 */
function readInkMap(image: HTMLImageElement, box: Size): InkMap | null {
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  if (!image.complete || image.naturalWidth === 0 || width === 0 || height === 0) return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  const rect = coverRect({ width: image.naturalWidth, height: image.naturalHeight }, { width, height });
  try {
    context.drawImage(image, rect.x, rect.y, rect.width, rect.height);
    const data = separate(context.getImageData(0, 0, width, height).data);
    return { data, width, height, scale: width / box.width };
  } catch {
    return null;
  }
}

/** Przygotowuje wszystko, co nie zmienia się między klatkami. `box` to rozmiar zdjęcia na stronie w px CSS. */
export function createLensView(
  image: HTMLImageElement,
  canvas: HTMLCanvasElement,
  box: Size,
): LensView | null {
  const map = readInkMap(image, box);
  const size = canvas.clientWidth;
  if (!map || size === 0) return null;
  const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
  const pixels = Math.round(size * dpr);
  if (canvas.width !== pixels) canvas.width = pixels;
  if (canvas.height !== pixels) canvas.height = pixels;
  return { map, size, dpr, lattices: SCREENS.map(({ angle }) => screenLattice(angle, size)) };
}

interface Plate {
  context: CanvasRenderingContext2D;
  view: LensView;
  centre: Point;
}

function drawPlate(plate: Plate, index: number): void {
  const { context, view, centre } = plate;
  const screen = SCREENS[index];
  const lattice = view.lattices[index];
  if (!screen || !lattice) return;
  const half = view.size / 2;
  context.fillStyle = screen.color;
  context.beginPath();
  for (let i = 0; i < lattice.length; i += 2) {
    const x = lattice[i] ?? 0;
    const y = lattice[i + 1] ?? 0;
    const offset = inkOffset(view.map, centre, { x: x - half, y: y - half });
    const radius = offset < 0 ? 0 : dotRadius((view.map.data[offset + screen.channel] ?? 0) / 255);
    if (radius === 0) continue;
    context.moveTo(x + radius, y);
    context.arc(x, y, radius, 0, FULL_CIRCLE);
  }
  context.fill();
}

/** Rysuje raster wokół punktu `centre` (px CSS na zdjęciu). Koło wycina CSS (border-radius). */
export function drawLens(context: CanvasRenderingContext2D, view: LensView, centre: Point): void {
  context.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  context.globalCompositeOperation = 'source-over';
  context.fillStyle = '#fff';
  context.fillRect(0, 0, view.size, view.size);
  context.globalCompositeOperation = 'multiply';
  for (let index = 0; index < SCREENS.length; index++) drawPlate({ context, view, centre }, index);
}
