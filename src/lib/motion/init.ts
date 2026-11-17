import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { initLazily } from '@/lib/motion/lazy';
import { animateLines, loadSplitText } from '@/lib/motion/lines';
import { getPreset, type Preset } from '@/lib/motion/presets';
import { tweenScroll } from '@/lib/motion/tween';

/** Znacznik odsłaniający element spod ukrycia z motion.css tuż przed ustawieniem jego stanu początkowego. */
const READY_ATTR = 'data-a-ready';

/** Presety bez triggera (fade) animujemy razem, w kolejności DOM, ze staggerem. */
function animateOnLoad(elements: Element[], preset: Preset): void {
  // lazy: false, bo domyślnie GSAP ustawia stan początkowy dopiero w następnym ticku, co daje klatkę z widoczną treścią.
  gsap.from(elements, { ...preset.from, lazy: false });
}

/**
 * Przejmuje ukrycie od bezpiecznika z <head>: klasa `js-motion` znika po 3 s, a elementy poniżej ekranu
 * dostają animację dopiero przy przewijaniu, więc od teraz trzyma je `html[data-motion]` (motion.css).
 * Gdy bezpiecznik zdążył zadziałać wcześniej, treść jest już widoczna i nie animujemy jej od ukrycia.
 */
function takeOverHide(): boolean {
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return false;
  root.setAttribute('data-motion', '');
  return true;
}

/** Odsłania element w CSS tuż przed gsap.from: GSAP odczytuje stan końcowy z CSS, a początkowy ustawia od razu. */
function reveal(el: Element): void {
  el.setAttribute(READY_ATTR, '');
}

function animateScrollPreset(el: Element, preset: Preset): void {
  if (preset.target === 'lines') return animateLines(el, preset);
  reveal(el);
  tweenScroll(preset.target === 'children' ? Array.from(el.children) : [el], el, preset);
}

/** Błąd jednego elementu nie może zostawić go ukrytego. */
function animateSafely(el: Element, preset: Preset): void {
  try {
    animateScrollPreset(el, preset);
  } catch (error) {
    reveal(el);
    console.warn('Motion: animacja elementu nie wystartowała', error);
  }
}

/**
 * Podpina presety pod elementy [data-a] (warunki startu sprawdza loader w Motion.astro).
 * Fade startuje od razu, presety ze ScrollTriggerem dopiero blisko widoku, żeby start strony był lekki.
 */
export function initMotion(elements: Element[]): void {
  if (!takeOverHide()) return;
  gsap.registerPlugin(ScrollTrigger);
  const onLoad: Element[] = [];
  const onScroll = new Map<Element, Preset>();
  let fadePreset: Preset | undefined;
  for (const el of elements) {
    const preset = getPreset(el.getAttribute('data-a'));
    if (!preset) continue;
    if (preset.start) {
      onScroll.set(el, preset);
    } else {
      onLoad.push(el);
      fadePreset = preset;
    }
  }
  if (fadePreset) {
    for (const el of onLoad) reveal(el);
    animateOnLoad(onLoad, fadePreset);
  }
  // Chunk SplitText pobieramy równolegle z resztą, żeby nie czekał w kolejce za pierwszym nagłówkiem.
  if ([...onScroll.values()].some((preset) => preset.target === 'lines'))
    loadSplitText().catch(() => undefined);
  initLazily(Array.from(onScroll.keys()), (el) => {
    const preset = onScroll.get(el);
    if (preset) animateSafely(el, preset);
  });
}
