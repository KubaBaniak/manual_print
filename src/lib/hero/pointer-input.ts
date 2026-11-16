// Wejście ze wskaźnika dla rozpasowania płyt: mysz nad całym hero, palec przeciągany po nagłówku.
import { pointerOffset, type Offset, type ReadoutSource } from '@/lib/hero/misregistration-math';

export interface Input {
  source: ReadoutSource;
  /** Odczyt układu odkładamy do klatki animacji: najpierw pomiar, potem zapis zmiennych. */
  measure: () => Offset;
}

export interface PointerBinding {
  hero: HTMLElement;
  title: HTMLElement;
  /** Gdy działa żyroskop, palec nie steruje płytami. */
  tiltHasSignal: () => boolean;
  onInput: (input: Input) => void;
  /** Kursor wyszedł z hero albo palec się oderwał: płyty wracają na środek. */
  onRelease: () => void;
}

/** Mysz: środek to nagłówek, pełne wychylenie to pół szerokości i wysokości sekcji. */
function onMouseMove(binding: PointerBinding, event: PointerEvent): void {
  if (event.pointerType !== 'mouse') return;
  const { hero, title } = binding;
  const point = { x: event.clientX, y: event.clientY };
  binding.onInput({
    source: 'cursor',
    measure: () => pointerOffset(point, title.getBoundingClientRect(), hero.getBoundingClientRect()),
  });
}

/** Zapas bez żyroskopu: przeciąganie palcem po nagłówku (touch-action: pan-y, więc strona dalej się przewija). */
function onTouchMove(binding: PointerBinding, event: PointerEvent): void {
  if (event.pointerType !== 'touch' || binding.tiltHasSignal()) return;
  const { title } = binding;
  const point = { x: event.clientX, y: event.clientY };
  binding.onInput({
    source: 'finger',
    measure: () => {
      const box = title.getBoundingClientRect();
      return pointerOffset(point, box, box);
    },
  });
}

function onTouchEnd(binding: PointerBinding, event: PointerEvent): void {
  if (event.pointerType === 'touch' && !binding.tiltHasSignal()) binding.onRelease();
}

/**
 * Wszystkie nasłuchy są pasywne: niczego nie blokują, a przewijanie strony zostaje natywne.
 * Zwraca funkcję odpinającą nasłuchy (ograniczony ruch może się włączyć w trakcie).
 */
export function bindPointer(binding: PointerBinding): () => void {
  const { hero, title } = binding;
  const controller = new AbortController();
  const passive = { passive: true, signal: controller.signal };
  hero.addEventListener('pointermove', (event) => onMouseMove(binding, event), passive);
  hero.addEventListener(
    'pointerleave',
    (event) => {
      if (event.pointerType === 'mouse') binding.onRelease();
    },
    passive,
  );
  title.addEventListener('pointermove', (event) => onTouchMove(binding, event), passive);
  title.addEventListener('pointerup', (event) => onTouchEnd(binding, event), passive);
  title.addEventListener('pointercancel', (event) => onTouchEnd(binding, event), passive);
  return () => controller.abort();
}
