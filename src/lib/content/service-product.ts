// Mapowanie usługi (pole `klucz`) na produkt formularza wyceny i link do sekcji wyceny na stronie głównej.
import { url, type Lang } from '@/i18n/routes';
import type { ProductKey } from '@/lib/forms/specs/shared';

/** Klucze to wartości pola `klucz` z plików `src/content/uslugi/*` (nie slugi adresów). */
const SERVICE_PRODUCTS: Record<string, ProductKey> = {
  instrukcje: 'broszura',
  cmr: 'cmr',
  opakowania: 'opak',
};

/** Produkt wyceny dla usługi; nieznana usługa (nowa w CMS) daje undefined, a link prowadzi do wyceny bez wyboru. */
export function productForService(klucz: string): ProductKey | undefined {
  return Object.hasOwn(SERVICE_PRODUCTS, klucz) ? SERVICE_PRODUCTS[klucz] : undefined;
}

/** Link do formularza wyceny na stronie głównej z wybranym produktem (`?produkt=`). */
export function quoteHref(lang: Lang, product?: string): string {
  const query = product ? `?produkt=${encodeURIComponent(product)}` : '';
  return `${url(lang, 'home')}${query}#wycena`;
}
