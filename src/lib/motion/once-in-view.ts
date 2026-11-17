/** Wywołuje `callback` jednorazowo, gdy element wejdzie w okno; bez IntersectionObserver od razu. */
export function onceInView(
  element: Element,
  callback: () => void,
  options: { rootMargin?: string; threshold?: number } = {},
): void {
  if (typeof IntersectionObserver === 'undefined') {
    callback();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, options);
  observer.observe(element);
}
