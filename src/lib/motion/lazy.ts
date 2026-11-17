/**
 * Inicjalizuje elementy dopiero, gdy są blisko widoku (jeden ekran w dół) albo już za nami (skok kotwicą).
 * IntersectionObserver reaguje tylko na zmianę przecięcia, więc po skoku przewijania sprzątamy resztę
 * po zatrzymaniu przewijania (sweep).
 */
export function initLazily(elements: Element[], init: (el: Element) => void): void {
  if (elements.length === 0) return;
  const pending = new Set(elements);
  let sweepTimer: number | undefined;

  function finish(): void {
    observer.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.clearTimeout(sweepTimer);
  }

  function run(el: Element): void {
    if (!pending.delete(el)) return;
    observer.unobserve(el);
    init(el);
    if (pending.size === 0) finish();
  }

  function sweep(): void {
    for (const el of Array.from(pending)) {
      if (el.getBoundingClientRect().top < window.innerHeight * 2) run(el);
    }
  }

  function onScroll(): void {
    window.clearTimeout(sweepTimer);
    sweepTimer = window.setTimeout(sweep, 150);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) run(entry.target);
      }
    },
    { rootMargin: '0px 0px 100% 0px' },
  );

  window.addEventListener('scroll', onScroll, { passive: true });
  for (const el of elements) observer.observe(el);
}
