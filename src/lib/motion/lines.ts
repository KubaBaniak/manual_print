import { gsap } from 'gsap';

import type { Preset } from '@/lib/motion/presets';
import { loadSplitText } from '@/lib/motion/split-text';
import { tweenScroll } from '@/lib/motion/tween';

/** Po tym czasie bez SplitText pokazujemy nagłówek bez animacji. */
const LOAD_TIMEOUT_MS = 2500;

/**
 * Linie w maskach (.split-line-mask w global.css). autoSplit dzieli ponownie po załadowaniu fontów
 * i zmianie szerokości, a zwrócona animacja jest sprzątana przed kolejnym splitem.
 * Nagłówek jest przezroczysty (motion.css) do chwili splitu; gdy ładowanie padnie, pokazujemy go bez animacji.
 */
export function animateLines(el: Element, preset: Preset): void {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('timeout')), LOAD_TIMEOUT_MS);
  });
  Promise.race([loadSplitText(), timeout])
    .then((SplitText) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        onSplit: (self) => {
          gsap.set(el, { opacity: 1 });
          return tweenScroll(self.lines as Element[], el, preset);
        },
      });
    })
    .catch((error: unknown) => {
      gsap.set(el, { opacity: 1 });
      console.warn('Motion: SplitText niedostępny', error);
    });
}
