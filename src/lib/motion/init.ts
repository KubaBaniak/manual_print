import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { getPreset, type Preset } from '@/lib/motion/presets';

function tweenScroll(targets: Element[], el: Element, preset: Preset): gsap.core.Tween {
  return gsap.from(targets, { ...preset.from, scrollTrigger: { trigger: el, start: preset.start } });
}

/**
 * Linie w maskach (.split-line-mask w global.css). autoSplit dzieli ponownie po załadowaniu fontów
 * i zmianie szerokości, a zwrócona animacja jest sprzątana przed kolejnym splitem.
 */
function animateLines(el: Element, preset: Preset): void {
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit: (self) => tweenScroll(self.lines as Element[], el, preset),
  });
}

function animateScrollPreset(el: Element, preset: Preset): void {
  if (preset.target === 'lines') return animateLines(el, preset);
  tweenScroll(preset.target === 'children' ? Array.from(el.children) : [el], el, preset);
}

/** Presety bez triggera (fade) animujemy razem, w kolejności DOM, ze staggerem. */
function animateOnLoad(elements: Element[], preset: Preset): void {
  gsap.from(elements, preset.from);
}

/** Rejestruje wtyczki i podpina presety pod elementy [data-a] Przy reduced-motion nic nie robi. */
export function initMotion(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const elements = Array.from(document.querySelectorAll('[data-a]'));
  if (elements.length === 0) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const onLoad: Element[] = [];
  let fadePreset: Preset | undefined;
  for (const el of elements) {
    const preset = getPreset(el.getAttribute('data-a'));
    if (!preset) continue;
    if (preset.start) {
      animateScrollPreset(el, preset);
    } else {
      onLoad.push(el);
      fadePreset = preset;
    }
  }
  if (fadePreset) animateOnLoad(onLoad, fadePreset);
}
