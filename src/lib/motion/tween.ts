import { gsap } from 'gsap';

import type { Preset } from '@/lib/motion/presets';

/** Animacja z ScrollTriggerem; stan początkowy ustawia od razu (lazy: false), bez klatki z widoczną treścią. */
export function tweenScroll(targets: Element[], el: Element, preset: Preset): gsap.core.Tween {
  return gsap.from(targets, {
    ...preset.from,
    lazy: false,
    scrollTrigger: { trigger: el, start: preset.start },
  });
}
