/** Cień nagłówka (klasa .scrolled) po zjechaniu ze szczytu strony. Tanio: klasa zmienia się tylko przy przejściu progu. */

const THRESHOLD = 10;

export function initHeaderShadow(): void {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return;
  let scrolled = false;
  function update(): void {
    const next = window.scrollY > THRESHOLD;
    if (next === scrolled) return;
    scrolled = next;
    header?.classList.toggle('scrolled', next);
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}
