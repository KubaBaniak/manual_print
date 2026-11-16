/** Mierzy wysokość nagłówka i zapisuje ją w --header-h (scroll-padding-top, przewijanie do kotwic). CSS ma tylko wartość startową. */

export function initHeaderHeight(): void {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return;
  const style = document.documentElement.style;
  let last = -1;
  function update(): void {
    const height = Math.round(header?.offsetHeight ?? 0);
    if (height === last || height === 0) return;
    last = height;
    style.setProperty('--header-h', `${height}px`);
  }
  new ResizeObserver(update).observe(header);
  update();
}
