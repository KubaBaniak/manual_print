// Wzornik papierów: wybór próbnika (WAI-ARIA tabs, roving tabindex) i rozkładanie wachlarza przy wejściu w widok.
import { growAxis, highlightAxis, readRange } from '@/lib/papers/gsm-axis-dom';
import { nextTabIndex } from '@/lib/papers/tabs';

const UNFOLD_QUERY = '(min-width: 641px) and (prefers-reduced-motion: no-preference)';
/** Czas rozkładania wachlarza (CSS: .9 s + opóźnienia próbników), po nim włączają się najechanie i uniesienie wybranego. */
const UNFOLD_MS = 1300;

interface Parts {
  root: HTMLElement;
  fan: HTMLElement;
  tabs: HTMLElement[];
  panels: HTMLElement[];
}

function findParts(root: HTMLElement): Parts | null {
  const fan = root.querySelector<HTMLElement>('[role="tablist"]');
  if (!fan) return null;
  const tabs = [...fan.querySelectorAll<HTMLElement>('[role="tab"]')];
  const panels = tabs.flatMap((tab) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');
    return panel ? [panel] : [];
  });
  return tabs.length > 0 && panels.length === tabs.length ? { root, fan, tabs, panels } : null;
}

function selectTab({ root, tabs, panels }: Parts, index: number): void {
  for (const [i, tab] of tabs.entries()) {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  }
  for (const [i, panel] of panels.entries()) {
    panel.hidden = i !== index;
    panel.toggleAttribute('data-on', i === index);
  }
  const tab = tabs[index];
  if (tab) highlightAxis(root, readRange(tab));
}

/** Wachlarz zamknięty w stos, rozkłada się raz, gdy wejdzie w widok; bez ruchu od razu gotowy. */
function setupUnfold({ fan, tabs }: Parts): void {
  if (!matchMedia(UNFOLD_QUERY).matches || !('IntersectionObserver' in window)) {
    fan.classList.add('ready');
    return;
  }
  for (const [i, tab] of tabs.entries()) tab.style.setProperty('--i', String(i));
  fan.classList.add('closed');
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fan.classList.remove('closed');
      setTimeout(() => fan.classList.add('ready'), UNFOLD_MS);
    },
    { rootMargin: '0px 0px -20% 0px' },
  );
  observer.observe(fan);
}

function bindTabs(parts: Parts): void {
  const { tabs } = parts;
  function select(index: number, focus = false): void {
    selectTab(parts, index);
    if (focus) tabs[index]?.focus();
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const target = nextTabIndex(event.key, index, tabs.length);
      if (target === null) return;
      event.preventDefault();
      select(target, true);
    });
  }
  select(0);
}

export function initSwatchFan(root: HTMLElement): void {
  const parts = findParts(root);
  if (!parts) return;
  bindTabs(parts);
  setupUnfold(parts);
  growAxis(root);
}
