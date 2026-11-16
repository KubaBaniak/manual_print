// Lupa z rastrem CMYK na zdjęciu w hero (makieta wariantu 6). Nasłuchy są lekkie i pasywne; piksele zdjęcia
// czytamy dopiero przy pierwszym użyciu, więc lupa nie opóźnia LCP. Rysujemy najwyżej raz na klatkę.
// Dotyk jak w makiecie: dotknięcie pokazuje lupę, ruch w poziomie ją prowadzi, a ruch w pionie przewija stronę
// (touch-action: pan-y), wtedy przeglądarka wysyła pointercancel i lupa znika.
import { clampToStage, type Point } from '@/lib/hero/halftone';
import { createLensView, drawLens, type LensView } from '@/lib/hero/lens-render';

/** Po oderwaniu palca lupa zostaje jeszcze chwilę, żeby dało się ją obejrzeć. */
const TOUCH_LINGER_MS = 1400;
// Etykieta przy prawym dolnym brzegu lupy (wartości z makiety).
const TAG_OFFSET = { x: -30, y: -18 };

interface Elements {
  stage: HTMLElement;
  image: HTMLImageElement;
  canvas: HTMLCanvasElement;
  tag: HTMLElement;
  context: CanvasRenderingContext2D;
}

interface Lens extends Elements {
  view: LensView | null;
  /** Położenie zdjęcia w oknie; null = trzeba zmierzyć w najbliższej klatce (po przewinięciu, zmianie okna). */
  rect: DOMRect | null;
  pointer: Point;
  active: boolean;
  inView: boolean;
  frame: number;
  hideTimer: number;
}

function findElements(stage: HTMLElement): Elements | null {
  const image = stage.querySelector('img');
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-lens]');
  const tag = stage.querySelector<HTMLElement>('[data-lens-tag]');
  const context = canvas?.getContext('2d');
  if (!image || !canvas || !tag || !context) return null;
  return { stage, image, canvas, tag, context };
}

function render(lens: Lens): void {
  lens.frame = 0;
  if (!lens.active) return;
  lens.rect ??= lens.stage.getBoundingClientRect();
  lens.view ??= createLensView(lens.image, lens.canvas, lens.rect);
  const { view, rect } = lens;
  if (!view) return;
  const centre = clampToStage(lens.pointer, {
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
  });
  const half = view.size / 2;
  lens.canvas.style.transform = `translate(${centre.x - half}px, ${centre.y - half}px)`;
  lens.tag.style.transform = `translate(${centre.x + half + TAG_OFFSET.x}px, ${centre.y + half + TAG_OFFSET.y}px)`;
  drawLens(lens.context, view, centre);
  // lens-used chowa podpowiedź na stałe po pierwszym użyciu.
  lens.stage.classList.add('lens-on', 'lens-used');
}

function show(lens: Lens, event: PointerEvent): void {
  if (!lens.inView) return;
  window.clearTimeout(lens.hideTimer);
  lens.active = true;
  lens.pointer = { x: event.clientX, y: event.clientY };
  if (lens.frame === 0) lens.frame = requestAnimationFrame(() => render(lens));
}

function hideNow(lens: Lens): void {
  lens.active = false;
  lens.stage.classList.remove('lens-on');
}

function hide(lens: Lens, delay = 0): void {
  window.clearTimeout(lens.hideTimer);
  if (delay === 0) hideNow(lens);
  else lens.hideTimer = window.setTimeout(() => hideNow(lens), delay);
}

/** Przy każdym wejściu mierzymy od nowa, żeby przesunięcie układu strony nie rozjechało lupy. */
function onEnter(lens: Lens, event: PointerEvent): void {
  lens.rect = null;
  lens.view = null;
  show(lens, event);
}

function onMove(lens: Lens, event: PointerEvent): void {
  // Palec bez nacisku nie wysyła ruchów, ale pióro nad ekranem tak; mysz działa bez przycisku.
  if (event.pointerType !== 'touch' || event.buttons !== 0) show(lens, event);
}

function onUp(lens: Lens, event: PointerEvent): void {
  if (event.pointerType !== 'mouse') hide(lens, TOUCH_LINGER_MS);
}

/** Po oderwaniu palca przeglądarka wysyła też pointerleave; wtedy lupa ma jeszcze zostać (onUp). */
function onLeave(lens: Lens, event: PointerEvent): void {
  if (event.pointerType !== 'touch') hide(lens);
}

function bindPointer(lens: Lens): void {
  const { stage } = lens;
  const passive = { passive: true };
  stage.addEventListener('pointerenter', (event) => onEnter(lens, event), passive);
  stage.addEventListener('pointerdown', (event) => show(lens, event), passive);
  stage.addEventListener('pointermove', (event) => onMove(lens, event), passive);
  stage.addEventListener('pointerup', (event) => onUp(lens, event), passive);
  stage.addEventListener('pointerleave', (event) => onLeave(lens, event), passive);
  stage.addEventListener('pointercancel', () => hide(lens), passive);
}

/** Przewijanie i zmiana okna tylko unieważniają pomiar; słuchamy ich, dopóki zdjęcie jest na ekranie. */
function watchLayout(lens: Lens): void {
  const passive = { passive: true };
  // Przy przewijaniu pod nieruchomym wskaźnikiem lupa ma podążać za zdjęciem, więc planujemy ponowne rysowanie.
  function invalidateRect(): void {
    lens.rect = null;
    if (lens.active && lens.frame === 0) lens.frame = requestAnimationFrame(() => render(lens));
  }
  function invalidateView(): void {
    lens.rect = null;
    lens.view = null;
  }
  const observer = new IntersectionObserver((entries) => {
    lens.inView = entries.at(-1)?.isIntersecting ?? false;
    invalidateView();
    if (lens.inView) {
      window.addEventListener('scroll', invalidateRect, passive);
      window.addEventListener('resize', invalidateView, passive);
      return;
    }
    window.removeEventListener('scroll', invalidateRect);
    window.removeEventListener('resize', invalidateView);
    hide(lens);
  });
  observer.observe(lens.stage);
  // <picture> podmienia źródło przy zmianie szerokości okna: nowe piksele czytamy przy następnym użyciu.
  lens.image.addEventListener('load', invalidateView, passive);
}

export function initLens(stage: HTMLElement): void {
  const elements = findElements(stage);
  if (!elements) return;
  const lens: Lens = {
    ...elements,
    view: null,
    rect: null,
    pointer: { x: 0, y: 0 },
    active: false,
    inView: false,
    frame: 0,
    hideTimer: 0,
  };
  bindPointer(lens);
  watchLayout(lens);
  // Bez tej klasy (brak JS) podpowiedź jest ukryta, a kursor zostaje zwykły.
  stage.classList.add('lens-ready');
}
