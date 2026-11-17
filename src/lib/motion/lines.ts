import { gsap } from 'gsap';
import type { SplitText } from 'gsap/SplitText';

import type { Preset } from '@/lib/motion/presets';
import { tweenScroll } from '@/lib/motion/tween';

type SplitTextClass = typeof SplitText;

let splitTextLoader: Promise<SplitTextClass> | undefined;

/** Po tym czasie bez SplitText pokazujemy nagłówek bez animacji. */
const LOAD_TIMEOUT_MS = 2500;

/** SplitText ładujemy dopiero, gdy jakiś nagłówek `lines` zaraz wejdzie w widok (osobny chunk). */
export function loadSplitText(): Promise<SplitTextClass> {
  splitTextLoader ??= import('gsap/SplitText').then(({ SplitText: Plugin }) => {
    gsap.registerPlugin(Plugin);
    return Plugin;
  });
  return splitTextLoader;
}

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
