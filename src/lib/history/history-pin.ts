/**
 * Oś czasu na stronie głównej (HomeHistory.astro, history.css).
 * Przypięcie robi CSS (position: sticky + .hist-spacer), więc układ strony nie zmienia się przy starcie
 * ani na końcu przypięcia. Skrypt tylko zamienia przewinięcie w pionie na przesunięcie listy w poziomie.
 */

/** Ten sam warunek co w history.css (oś pozioma). */
const PIN_QUERY = '(min-width: 1000px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';
const REVEAL_QUERY = '(max-width: 999px) and (prefers-reduced-motion: no-preference)';
/** Wolne miejsce za ostatnią kartą na końcu przewijania (makieta: +32). */
const END_GAP = 32;
/** Wygładzanie: część drogi do celu pokonywana w jednej klatce (makieta: scrub 0.8). */
const EASE = 0.18;

interface Parts {
  section: HTMLElement;
  pin: HTMLElement;
  stage: HTMLElement;
  track: HTMLElement;
  spacer: HTMLElement;
  bar: HTMLElement | null;
}

/** Postęp 0..1: ile drogi przypięcia (travel) już przewinięto. */
export function pinProgress(scrolled: number, travel: number): number {
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, scrolled / travel));
}

/** Kolejna wartość wygładzana; blisko celu przeskakuje na cel, żeby pętla się kończyła. */
export function easeToward(current: number, target: number): number {
  const next = current + (target - current) * EASE;
  return Math.abs(target - next) < 0.001 ? target : next;
}

function findParts(section: HTMLElement): Parts | undefined {
  const pin = section.querySelector<HTMLElement>('[data-history-pin]');
  const stage = section.querySelector<HTMLElement>('[data-history-stage]');
  const track = section.querySelector<HTMLElement>('[data-history-track]');
  const spacer = section.querySelector<HTMLElement>('.hist-spacer');
  if (!pin || !stage || !track || !spacer) return undefined;
  return {
    section,
    pin,
    stage,
    track,
    spacer,
    bar: section.querySelector<HTMLElement>('[data-history-bar]'),
  };
}

function stickyTop(stage: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(stage).top) || 0;
}

function bindPin(parts: Parts): void {
  const { section, pin, stage, track, spacer, bar } = parts;
  const query = window.matchMedia(PIN_QUERY);
  let current = 0;
  let target = 0;
  let frame = 0;

  function isPinned(): boolean {
    return query.matches && !section.classList.contains('is-unpinned');
  }
  function render(): void {
    if (!isPinned()) {
      track.style.transform = '';
      return;
    }
    const distance = Math.max(0, track.scrollWidth - stage.clientWidth + END_GAP);
    track.style.transform = `translate3d(${(-current * distance).toFixed(2)}px,0,0)`;
    bar?.style.setProperty('transform', `scaleX(${current.toFixed(4)})`);
  }
  function tick(): void {
    current = easeToward(current, target);
    render();
    frame = current === target ? 0 : requestAnimationFrame(tick);
  }
  function readTarget(): void {
    target = isPinned()
      ? pinProgress(stickyTop(stage) - pin.getBoundingClientRect().top, spacer.offsetHeight)
      : 0;
  }
  function onScroll(): void {
    readTarget();
    if (frame === 0 && current !== target) frame = requestAnimationFrame(tick);
  }
  /** Scena wyższa niż okno pod nagłówkiem nie może być przypięta (dół byłby niedostępny): wtedy zostaje siatka. */
  function measure(): void {
    section.classList.remove('is-unpinned');
    const fits = !query.matches || stage.offsetHeight <= window.innerHeight - stickyTop(stage);
    section.classList.toggle('is-unpinned', !fits);
    readTarget();
    current = target;
    render();
  }

  measure();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  document.fonts.ready.then(measure).catch(() => undefined);
  // Fokus albo szukanie w stronie może przewinąć ukryty overflow sceny; oś ma zależeć tylko od przewijania strony.
  stage.addEventListener('scroll', () => stage.scrollTo(0, 0));
}

/** Układ pionowy: karty wjeżdżają po kolei, gdy wchodzą w okno. */
function bindReveal(track: HTMLElement): void {
  if (!window.matchMedia(REVEAL_QUERY).matches) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  for (const card of track.children) {
    // Karty widoczne od razu (albo już minięte) zostają na miejscu, bez mignięcia.
    if (card.getBoundingClientRect().top < window.innerHeight * 0.88) card.classList.add('in');
    else observer.observe(card);
  }
  track.classList.add('is-reveal');
}

/** Bez JS i przy prefers-reduced-motion sekcja zostaje zwykłą listą (CSS). */
export function initHistoryPin(): void {
  for (const section of document.querySelectorAll<HTMLElement>('[data-history]')) {
    const parts = findParts(section);
    if (!parts) continue;
    bindPin(parts);
    bindReveal(parts.track);
  }
}
