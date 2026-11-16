// Rozpasowanie płyt CMYK w hero (makieta wariantu 6): przycisk włącza --mis, a kursor, palec na nagłówku albo
// przechylenie telefonu przesuwają płyty przez --mx/--my. Zapisujemy tylko zmienne CSS, raz na klatkę.
import {
  fillReadout,
  formatMm,
  misregistrationMm,
  readoutKey,
  ZERO,
  type Offset,
  type ReadoutSource,
} from '@/lib/hero/misregistration-math';
import { bindPointer, type Input } from '@/lib/hero/pointer-input';
import {
  createTilt,
  requestTilt,
  syncTilt,
  tiltNeedsPermission,
  tiltSupported,
  type TiltState,
} from '@/lib/hero/tilt';

interface Elements {
  hero: HTMLElement;
  title: HTMLElement;
  toggle: HTMLButtonElement;
  tiltButton: HTMLButtonElement;
  readout: HTMLElement;
  status: HTMLElement;
}

interface Demo extends Elements {
  lang: string;
  active: boolean;
  offset: Offset;
  source: ReadoutSource;
  pending: Input | null;
  frame: number;
  tilt: TiltState;
}

function findElements(hero: HTMLElement): Elements | null {
  const title = hero.querySelector<HTMLElement>('[data-hero-title]');
  const toggle = hero.querySelector<HTMLButtonElement>('[data-reg-toggle]');
  const tiltButton = hero.querySelector<HTMLButtonElement>('[data-reg-tilt]');
  const readout = hero.querySelector<HTMLElement>('[data-reg-readout]');
  const status = hero.querySelector<HTMLElement>('[data-reg-status]');
  if (!title || !toggle || !tiltButton || !readout || !status) return null;
  return { hero, title, toggle, tiltButton, readout, status };
}

/** Zdania odczytu przychodzą ze słownika jako data-* na elemencie odczytu. */
function readoutText(demo: Demo): string {
  const template = demo.readout.dataset[readoutKey(demo.active, demo.offset, demo.source)] ?? '';
  return fillReadout(template, formatMm(misregistrationMm(demo.active, demo.offset), demo.lang));
}

function render(demo: Demo): void {
  const { style } = demo.hero;
  style.setProperty('--mis', demo.active ? '1' : '0');
  style.setProperty('--mx', demo.offset.x.toFixed(3));
  style.setProperty('--my', demo.offset.y.toFixed(3));
  const text = readoutText(demo);
  if (demo.readout.textContent !== text) demo.readout.textContent = text;
}

function flush(demo: Demo): void {
  demo.frame = 0;
  const input = demo.pending;
  demo.pending = null;
  if (!input || !demo.active) return;
  demo.offset = input.measure();
  demo.source = input.source;
  render(demo);
}

/** Zapamiętuje ostatnie wejście i rysuje je w najbliższej klatce. Przy spasowanych płytach wejście nic nie robi. */
function schedule(demo: Demo, input: Input): void {
  if (!demo.active) return;
  demo.pending = input;
  if (demo.frame === 0) demo.frame = requestAnimationFrame(() => flush(demo));
}

function recenter(demo: Demo): void {
  schedule(demo, { source: demo.source, measure: () => ZERO });
}

function setActive(demo: Demo, active: boolean): void {
  demo.active = active;
  demo.offset = ZERO;
  demo.pending = null;
  demo.tilt.base = null;
  demo.toggle.setAttribute('aria-pressed', String(active));
  render(demo);
  // Czytnik ekranu słyszy odczyt tylko po kliknięciu przycisku, nie przy każdym ruchu kursora.
  demo.status.textContent = readoutText(demo);
}

/** Przycisk znika po decyzji (iOS pamięta odmowę do końca sesji); fokus przechodzi wtedy na sąsiada. */
function retireTiltButton(demo: Demo): void {
  const { tiltButton, toggle } = demo;
  if (tiltButton.hidden) return;
  const hadFocus = document.activeElement === tiltButton;
  tiltButton.hidden = true;
  if (hadFocus) toggle.focus();
}

async function askForTilt(demo: Demo): Promise<void> {
  const granted = await requestTilt(demo.tilt);
  retireTiltButton(demo);
  if (granted && !demo.active) setActive(demo, true);
}

/**
 * Nasłuch działa od razu: Android wysyła odczyty bez pytania, iOS dopiero po zgodzie udzielonej przyciskiem.
 * Przycisk pokazujemy jak w makiecie (jest API zgody i ekran dotykowy), a chowamy, gdy odczyty przyszły bez niego.
 */
function bindTilt(demo: Demo): void {
  if (!tiltSupported()) return;
  if (!tiltNeedsPermission() || !window.matchMedia('(hover: none)').matches) return;
  demo.tiltButton.hidden = false;
  demo.tiltButton.addEventListener('click', () => void askForTilt(demo));
}

function onTilt(demo: Demo, offset: Offset): void {
  retireTiltButton(demo);
  schedule(demo, { source: 'tilt', measure: () => offset });
}

function watchVisibility(demo: Demo): void {
  const observer = new IntersectionObserver((entries) => {
    demo.tilt.inView = entries.at(-1)?.isIntersecting ?? false;
    syncTilt(demo.tilt);
    if (!demo.tilt.inView) recenter(demo);
  });
  observer.observe(demo.hero);
}

export function initMisregistration(hero: HTMLElement): void {
  const elements = findElements(hero);
  if (!elements) return;
  const demo: Demo = {
    ...elements,
    lang: document.documentElement.lang || 'pl',
    active: false,
    offset: ZERO,
    source: 'cursor',
    pending: null,
    frame: 0,
    tilt: createTilt((offset) => onTilt(demo, offset)),
  };
  elements.toggle.addEventListener('click', () => setActive(demo, !demo.active));
  // Ograniczony ruch: przycisk przełącza stan skokowo (bez przejścia w CSS), a nic nie podąża za kursorem ani telefonem.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  bindPointer({
    hero: demo.hero,
    title: demo.title,
    tiltHasSignal: () => demo.tilt.hasSignal,
    onInput: (input) => schedule(demo, input),
    onRelease: () => recenter(demo),
  });
  bindTilt(demo);
  watchVisibility(demo);
}
