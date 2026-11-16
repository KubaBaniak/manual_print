import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { getPreset, type Preset } from '@/lib/motion/presets';

/** Owija każdą linię w maskę .split-line (CSS w global.css), zwraca linie do animacji. */
function splitLines(heading: Element): Element[] {
  const split = new SplitText(heading, { type: 'lines', linesClass: 'split-line-inner' });
  for (const line of split.lines as HTMLElement[]) {
    const mask = document.createElement('div');
    mask.className = 'split-line';
    line.parentNode?.insertBefore(mask, line);
    mask.appendChild(line);
  }
  return split.lines as Element[];
}

function resolveTargets(el: Element, preset: Preset): Element[] {
  if (preset.target === 'children') return Array.from(el.children);
  if (preset.target === 'lines') return splitLines(el);
  return [el];
}

function animateScrollPreset(el: Element, preset: Preset): void {
  gsap.from(resolveTargets(el, preset), {
    ...preset.from,
    scrollTrigger: { trigger: el, start: preset.start },
  });
}

/** Presety bez triggera (fade) animujemy razem, w kolejności DOM, ze staggerem. */
function animateOnLoad(elements: Element[], preset: Preset): void {
  gsap.from(elements, preset.from);
}

/** Rejestruje wtyczki i podpina presety pod elementy [data-a]. Przy reduced-motion nic nie robi. */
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
