import {
  createLatestTracker,
  FALLBACK_OFFSET,
  HEADER_GAP,
  isPlainClick,
  resolveAnchorId,
  scrollDuration,
} from '@/lib/motion/anchor-logic';

/** Wysokość przyklejonego nagłówka; nagłówek niesticky nie zasłania celu, więc daje 0. */
function headerOffset(): number {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return FALLBACK_OFFSET;
  const position = getComputedStyle(header).position;
  return position === 'sticky' || position === 'fixed' ? Math.round(header.offsetHeight) + HEADER_GAP : 0;
}

function focusTarget(target: HTMLElement): void {
  if (!target.hasAttribute('tabindex') && !target.matches('a[href], button, input, select, textarea')) {
    target.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });
}

const scrolls = createLatestTracker();

/**
 * Strona główna: `content-visibility: auto` (home-fold.css) daje sekcjom wysokość zastępczą, więc gsap policzyłby
 * cel z przybliżenia. Klasa renderuje wszystkie sekcje na stałe (do końca życia strony), dzięki czemu pomiar
 * w chwili czytania getBoundingClientRect i samo przewinięcie trafiają w prawdziwą pozycję kotwicy.
 */
function renderSkippedSections(): void {
  document.documentElement.classList.add('is-anchor-scrolling');
}

function finish(target: HTMLElement, hash: string, userTookOver: boolean): void {
  if (location.hash !== hash) history.pushState(null, '', hash);
  // Gdy użytkownik sam przejął przewijanie (kółko/dotyk), hash się aktualizuje, ale fokus zostaje tam, gdzie jest.
  if (!userTookOver) focusTarget(target);
}

/** Zwraca true, gdy animację przerwał użytkownik (autoKill), false po normalnym dojściu do celu. */
async function animateTo(target: HTMLElement, offset: number): Promise<boolean> {
  const [{ gsap }, { ScrollToPlugin }] = await Promise.all([import('gsap'), import('gsap/ScrollToPlugin')]);
  gsap.registerPlugin(ScrollToPlugin);
  const distance = target.getBoundingClientRect().top - offset;
  return new Promise<boolean>((resolve) => {
    gsap.to(window, {
      scrollTo: { y: target, offsetY: offset, autoKill: true },
      duration: scrollDuration(distance),
      ease: 'power3.inOut',
      overwrite: true,
      onComplete: () => resolve(false),
      onInterrupt: () => resolve(true),
    });
  });
}

function jumpTo(target: HTMLElement): void {
  target.scrollIntoView();
}

/** Animuje przewinięcie; zwraca true, gdy przejął je użytkownik. Przy błędzie GSAP-a robi zwykły skok. */
async function scrollAnimated(target: HTMLElement, token: number): Promise<boolean> {
  try {
    return await animateTo(target, headerOffset());
  } catch {
    // GSAP się nie załadował (offline, nieaktualny deploy): zwykły skok zamiast martwego kliknięcia
    if (scrolls.isLatest(token)) jumpTo(target);
    return false;
  }
}

async function scrollToTarget(target: HTMLElement, hash: string): Promise<void> {
  const token = scrolls.begin();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let userTookOver = false;
  if (reduced) jumpTo(target);
  else userTookOver = await scrollAnimated(target, token);
  // Starsze przewinięcie (przerwane kolejnym kliknięciem) nie może zmieniać hasha ani fokusa.
  if (scrolls.isLatest(token)) finish(target, hash, userTookOver);
}

function onClick(event: MouseEvent): void {
  if (!isPlainClick(event) || !(event.target instanceof Element)) return;
  const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!anchor) return;
  const id = resolveAnchorId(
    {
      href: anchor.href,
      hasSkipAttribute: anchor.hasAttribute('data-no-scroll') || anchor.hasAttribute('data-quick'),
      target: anchor.getAttribute('target'),
      download: anchor.hasAttribute('download'),
    },
    location,
  );
  if (id === null) return;
  const target = document.getElementById(id);
  if (!target) return;
  renderSkippedSections();
  event.preventDefault();
  scrollToTarget(target, anchor.hash).catch((error: unknown) => console.warn('anchor-scroll', error));
}

/** Płynne przewijanie do #kotwic. GSAP ładuje się dopiero przy pierwszym kwalifikującym się kliknięciu. */
export function initAnchorScroll(): void {
  document.addEventListener('click', onClick);
}
