/**
 * Wywołuje `onEnter`, gdy element zbliża się do okna (margines `rootMargin`), i `onLeave`, gdy się oddala.
 * Dzięki temu nasłuchiwanie scrolla działa tylko wtedy, gdy sekcja jest blisko ekranu.
 * Bez IntersectionObserver sekcja jest traktowana jako stale blisko (onEnter od razu, onLeave nigdy).
 */
export function whileNearViewport(
  element: Element,
  handlers: { onEnter: () => void; onLeave: () => void },
  rootMargin = '100% 0px',
): void {
  if (typeof IntersectionObserver === 'undefined') {
    handlers.onEnter();
    return;
  }
  let near = false;
  const observer = new IntersectionObserver(
    (entries) => {
      const last = entries.at(-1);
      if (!last || last.isIntersecting === near) return;
      near = last.isIntersecting;
      if (near) handlers.onEnter();
      else handlers.onLeave();
    },
    { rootMargin },
  );
  observer.observe(element);
}
