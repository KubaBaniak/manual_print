import { whileNearViewport } from '@/lib/motion/near-viewport';

/** Wstęga papieru przesuwa się przez stanowiska procesu (jak scrub w makiecie wariantu 6). */

const START = 0.75; // początek: góra bloku na 75% wysokości okna
const END = 0.6; // koniec: dół bloku na 60% wysokości okna

/** Postęp 0..1 przy przewijaniu bloku o danym położeniu (top) i wysokości. */
export function flowProgress(top: number, height: number, viewport: number): number {
  const span = height + (START - END) * viewport;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (START * viewport - top) / span));
}

/** Czy stanowisko jest już „włączone” przy danym postępie. */
export function stationOn(index: number, count: number, progress: number): boolean {
  if (count < 2) return progress > 0;
  return progress >= index / (count - 1) - 0.02;
}

function bind(flow: HTMLElement): void {
  const fill = flow.querySelector<HTMLElement>('.flow-line i');
  const steps = Array.from(flow.querySelectorAll('[data-flow-step]'));
  function update(): void {
    const rect = flow.getBoundingClientRect();
    const progress = flowProgress(rect.top, rect.height, window.innerHeight);
    fill?.style.setProperty('--p', progress.toFixed(3));
    for (const [index, step] of steps.entries()) {
      step.classList.toggle('on', stationOn(index, steps.length, progress));
    }
  }
  let frame = 0;
  function schedule(): void {
    if (frame === 0) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    }
  }
  function attach(): void {
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
  }
  function detach(): void {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  }
  // Pomiar (getBoundingClientRect) dopiero w klatce, więc zapis klasy nie wymusza synchronicznego przeliczenia
  // układu całego (dużego) dokumentu przy starcie; rAF biegnie przed malowaniem, więc pierwszy widok jest już poprawny.
  flow.classList.add('is-flowing');
  schedule();
  whileNearViewport(flow, { onEnter: attach, onLeave: detach });
}

/** Bez JS i przy prefers-reduced-motion linia jest pełna, a wszystkie stanowiska włączone (CSS). */
export function initProcessFlow(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const flow of document.querySelectorAll<HTMLElement>('[data-flow]')) bind(flow);
}
