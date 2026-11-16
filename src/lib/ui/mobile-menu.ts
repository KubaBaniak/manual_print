/** Menu mobilne nagłówka: przycisk .menu-btn otwiera i zamyka nawigację (#nav) w .site-head. */

const BREAKPOINT = '(max-width: 1060px)';

interface MenuParts {
  header: HTMLElement;
  button: HTMLButtonElement;
  nav: HTMLElement;
}

function findParts(): MenuParts | null {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const button = header?.querySelector<HTMLButtonElement>('.menu-btn');
  const nav = header?.querySelector<HTMLElement>('.nav');
  return header && button && nav ? { header, button, nav } : null;
}

function setOpen({ header, button }: MenuParts, open: boolean): void {
  header.classList.toggle('open', open);
  button.setAttribute('aria-expanded', String(open));
  const label = open ? button.dataset.labelClose : button.dataset.labelOpen;
  if (label) button.textContent = label;
}

export function initMobileMenu(): void {
  const parts = findParts();
  if (!parts) return;
  const { header, button, nav } = parts;
  function isOpen(): boolean {
    return header.classList.contains('open');
  }

  button.addEventListener('click', () => setOpen(parts, !isOpen()));
  // Po kliknięciu linku (także zmiana języka, kotwica) menu się zamyka.
  nav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) setOpen(parts, false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(parts, false);
    button.focus();
  });
  // Zamknięcie, gdy fokus lub klik opuszcza nagłówek.
  header.addEventListener('focusout', (event) => {
    if (isOpen() && event.relatedTarget instanceof Node && !header.contains(event.relatedTarget))
      setOpen(parts, false);
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && event.target instanceof Node && !header.contains(event.target)) setOpen(parts, false);
  });
  window.matchMedia(BREAKPOINT).addEventListener('change', (event) => {
    if (!event.matches) setOpen(parts, false);
  });
  // Sygnał dla skryptu w <head>: nawigacja zostaje schowana za przyciskiem tylko, gdy menu działa.
  document.documentElement.classList.add('menu-ready');
}
