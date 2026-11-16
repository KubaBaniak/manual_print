// Oś gramatur w DOM: podświetlenie kresek wybranego papieru i wyrastanie kresek po wejściu w widok.
import { isTickOn } from '@/lib/papers/gsm-axis';
import type { GsmRange } from '@/lib/papers/paper-view';

const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

/** Zakres z atrybutów data-from i data-to próbnika; null, gdy papier nie ma zakresu. */
export function readRange(tab: HTMLElement): GsmRange | null {
  const { from, to } = tab.dataset;
  if (!from || !to) return null;
  return { from: Number(from), to: Number(to) };
}

export function highlightAxis(root: HTMLElement, range: GsmRange | null): void {
  const axis = root.querySelector<HTMLElement>('[data-gsm-axis]');
  if (!axis) return;
  axis.classList.toggle('has-sel', range !== null);
  for (const tick of axis.querySelectorAll<HTMLElement>('.tick')) {
    tick.classList.toggle('on', isTickOn(Number(tick.dataset.g), range));
  }
}

/** Kreski startują ze skali 0 i rosną po kolei, gdy oś wejdzie w widok (bez ruchu zostają widoczne). */
export function growAxis(root: HTMLElement): void {
  const axis = root.querySelector<HTMLElement>('[data-gsm-axis]');
  if (!axis || !matchMedia(MOTION_QUERY).matches || !('IntersectionObserver' in window)) return;
  for (const [i, tick] of axis.querySelectorAll<HTMLElement>('.tick').entries()) {
    tick.style.setProperty('--i', String(i));
  }
  axis.classList.add('grow');
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      axis.classList.remove('grow');
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  observer.observe(axis);
}
