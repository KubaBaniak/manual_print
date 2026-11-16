// Rozpasowanie płyt CMYK w hero (makieta wariantu 6): przycisk włącza --mis, a kursor, palec na nagłówku albo
// przechylenie telefonu przesuwają płyty przez --mx/--my. Zapisujemy tylko zmienne CSS na nagłówku (nie na całym hero, żeby
// zmiana nie unieważniała stylów zdjęcia), raz na klatkę.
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
  controls: HTMLElement;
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
  /** Ruch nie jest ograniczony w systemie: wskaźnik i żyroskop mogą sterować płytami. */
  motion: boolean;
  tiltAvailable: boolean;
  unbindPointer: (() => void) | null;
}

function findElements(hero: HTMLElement): Elements | null {
  const title = hero.querySelector<HTMLElement>('[data-hero-title]');
  const toggle = hero.querySelector<HTMLButtonElement>('[data-reg-toggle]');
  const tiltButton = hero.querySelector<HTMLButtonElement>('[data-reg-tilt]');
  const controls = hero.querySelector<HTMLElement>('[data-reg-controls]');
  const readout = hero.querySelector<HTMLElement>('[data-reg-readout]');
  const status = hero.querySelector<HTMLElement>('[data-reg-status]');
  if (!title || !toggle || !tiltButton || !controls || !readout || !status) return null;
  return { hero, title, toggle, tiltButton, controls, readout, status };
}

/** Zdania odczytu przychodzą ze słownika jako data-* na elemencie odczytu. */
function readoutText(demo: Demo): string {
  const template = demo.readout.dataset[readoutKey(demo.active, demo.offset, demo.source)] ?? '';
  return fillReadout(template, formatMm(misregistrationMm(demo.active, demo.offset), demo.lang));
}

function render(demo: Demo): void {
  const { style } = demo.title;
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

/** Nasłuch żyroskopu działa tylko, gdy demo jest włączone, ruch dozwolony, a hero widać. */
function syncInputs(demo: Demo): void {
  demo.tilt.enabled = demo.active && demo.motion;
  syncTilt(demo.tilt);
}

function setActive(demo: Demo, active: boolean): void {
  demo.active = active;
  demo.offset = ZERO;
  demo.pending = null;
  demo.tilt.base = null;
  syncInputs(demo);
  demo.toggle.setAttribute('aria-pressed', String(active));
  render(demo);
  // Czytnik ekranu słyszy odczyt tylko po kliknięciu przycisku, nie przy każdym ruchu kursora.
  demo.status.textContent = readoutText(demo);
}

/** Przycisk znika po decyzji (iOS pamięta odmowę do końca sesji); fokus przechodzi wtedy na sąsiada. */
function retireTiltButton(demo: Demo): void {
  const { tiltButton, toggle } = demo;
  demo.tiltAvailable = false;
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

function resetTilt(demo: Demo): void {
  demo.tilt.base = null;
  recenter(demo);
}

/**
 * Przycisk zgody pokazujemy jak w makiecie (jest API zgody i ekran dotykowy), a chowamy, gdy odczyty przyszły bez
 * niego albo po decyzji. Sam nasłuch włącza syncInputs.
 */
function bindTilt(demo: Demo): void {
  demo.tiltAvailable = tiltSupported() && tiltNeedsPermission() && window.matchMedia('(hover: none)').matches;
  demo.tiltButton.addEventListener('click', () => void askForTilt(demo));
  // Po obrocie ekranu osie żyroskopu zamieniają się miejscami, więc pozycję wyjściową łapiemy od nowa.
  if (screen.orientation) screen.orientation.addEventListener('change', () => resetTilt(demo));
  else window.addEventListener('orientationchange', () => resetTilt(demo));
}

/** Ograniczony ruch (także zmieniony w trakcie): przycisk przełącza stan skokowo, a nic nie podąża za kursorem ani telefonem. */
function applyMotion(demo: Demo, reduced: boolean): void {
  demo.motion = !reduced;
  demo.unbindPointer?.();
  demo.unbindPointer = reduced
    ? null
    : bindPointer({
        hero: demo.hero,
        title: demo.title,
        tiltHasSignal: () => demo.tilt.hasSignal,
        onInput: (input) => schedule(demo, input),
        onRelease: () => recenter(demo),
      });
  demo.tiltButton.hidden = reduced || !demo.tiltAvailable;
  syncInputs(demo);
  if (reduced) recenter(demo);
}

function onTilt(demo: Demo, offset: Offset): void {
  retireTiltButton(demo);
  schedule(demo, { source: 'tilt', measure: () => offset });
}

function watchVisibility(demo: Demo): void {
  const observer = new IntersectionObserver((entries) => {
    demo.tilt.inView = entries.at(-1)?.isIntersecting ?? false;
    syncInputs(demo);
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
    motion: true,
    tiltAvailable: false,
    unbindPointer: null,
  };
  // Bez JS przyciski są ukryte (atrybut hidden w HTML); skrypt je odsłania.
  elements.controls.hidden = false;
  elements.toggle.addEventListener('click', () => setActive(demo, !demo.active));
  bindTilt(demo);
  watchVisibility(demo);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  applyMotion(demo, reducedMotion.matches);
  reducedMotion.addEventListener('change', (event) => applyMotion(demo, event.matches));
}
