import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { getPreset, type Preset } from '@/lib/motion/presets';

function tweenScroll(targets: Element[], el: Element, preset: Preset): gsap.core.Tween {
  return gsap.from(targets, {
    ...preset.from,
    lazy: false,
    scrollTrigger: { trigger: el, start: preset.start },
  });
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
    onSplit: (self) => {
      // Nagłówek jest ukryty przez motion.css do chwili splitu (bez migotania pełnego tekstu).
      gsap.set(el, { visibility: 'visible' });
      return tweenScroll(self.lines as Element[], el, preset);
    },
  });
}

function animateScrollPreset(el: Element, preset: Preset): void {
  if (preset.target === 'lines') return animateLines(el, preset);
  tweenScroll(preset.target === 'children' ? Array.from(el.children) : [el], el, preset);
}

/** Presety bez triggera (fade) animujemy razem, w kolejności DOM, ze staggerem. */
function animateOnLoad(elements: Element[], preset: Preset): void {
  // lazy: false, bo domyślnie GSAP ustawia stan początkowy dopiero w następnym ticku, co daje klatkę z widoczną treścią.
  gsap.from(elements, { ...preset.from, lazy: false });
}

/** Zdejmuje klasę `js-motion` (ukrycie przed pierwszym malowaniem, motion.css). */
function releaseMotionHide(): void {
  document.documentElement.classList.remove('js-motion');
}

/** Rejestruje wtyczki i podpina presety pod elementy [data-a] (warunki startu sprawdza loader w Motion.astro). */
export function initMotion(elements: Element[]): void {
  // Najpierw zdejmujemy ukrycie z motion.css: gsap.from odczytuje stan końcowy z CSS, a stan początkowy ustawia od razu (bez klatki pośredniej).
  releaseMotionHide();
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
