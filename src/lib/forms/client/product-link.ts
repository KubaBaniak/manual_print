// Most między przyciskami „Wycena …” (`href="#wycena"` + `data-product="<klucz>"`) a wyspą formularza.
// Wyspa hydruje się dopiero przy widoczności (`client:visible`), a przyciski oferty są wyżej na stronie,
// więc kliknięcia łapie zawsze ładowany skrypt sekcji: zapamiętuje produkt i wysyła zdarzenie.
// Wyspa po starcie odbiera zapamiętany wybór, a potem słucha zdarzenia. Adres `?produkt=<klucz>` działa
// tak samo (np. przycisk wyceny na stronie usługi).
import { PRODUCT_KEYS, type ProductKey } from '@/lib/forms/specs/shared';

export const QUOTE_PRODUCT_EVENT = 'quote:product';

/** Parametr adresu z kluczem produktu. */
const SEARCH_PARAM = 'produkt';

export function toProductKey(value: string | null | undefined): ProductKey | undefined {
  return PRODUCT_KEYS.find((key) => key === value);
}

export function productFromSearch(search: string): ProductKey | undefined {
  return toProductKey(new URLSearchParams(search).get(SEARCH_PARAM));
}

/** Zwraca i czyści produkt zapamiętany przed hydracją wyspy. */
export function takePendingProduct(root: HTMLElement = document.documentElement): ProductKey | undefined {
  const key = toProductKey(root.dataset.quoteProduct);
  delete root.dataset.quoteProduct;
  return key;
}

function onClick(event: MouseEvent): void {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLElement>('[data-product]');
  const key = toProductKey(link?.dataset.product);
  if (!key) return;
  // Bez preventDefault: przewijanie do #wycena robi anchor-scroll albo przeglądarka.
  document.documentElement.dataset.quoteProduct = key;
  document.dispatchEvent(new CustomEvent<ProductKey>(QUOTE_PRODUCT_EVENT, { detail: key }));
}

export function listenProductLinks(): void {
  document.addEventListener('click', onClick);
}
