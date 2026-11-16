// Odświeża pasek ważności w przeglądarce, żeby nieświeża wersja strony pokazywała prawdziwy upływ.
import { isExpired } from '@/lib/hero/iso-badge';
import { fillMonths, monthsLeft, validityFraction } from '@/lib/iso-validity';

function paint(card: HTMLElement, from: number, to: number): void {
  const fraction = validityFraction(from, to);
  const bar = card.querySelector<HTMLElement>('[role="progressbar"]');
  bar?.style.setProperty('--v', fraction.toFixed(3));
  bar?.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
  const left = card.querySelector<HTMLElement>('[data-iso-left]');
  if (left) left.textContent = fillMonths(card.dataset.template ?? '', monthsLeft(to));
}

function update(card: HTMLElement): void {
  const from = Date.parse(card.dataset.from ?? '');
  const to = Date.parse(card.dataset.to ?? '');
  if (Number.isNaN(from) || Number.isNaN(to)) return;
  // Wygasły od czasu zbudowania strony: ukrywamy kartę certyfikatu (tak samo jak przy budowaniu).
  if (isExpired(to)) {
    card.hidden = true;
    card.closest('.iso-grid')?.classList.add('iso-solo');
    return;
  }
  paint(card, from, to);
}

export function initIsoValidity(root: ParentNode = document): void {
  for (const card of root.querySelectorAll<HTMLElement>('[data-iso-validity]')) update(card);
}
