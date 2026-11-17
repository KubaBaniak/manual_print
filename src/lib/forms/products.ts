// Konfiguracja pól specyfikacji wyceny (dane z makiety) i budowa karty zlecenia.
import type { Lang } from '@/i18n/routes';
import { broszura } from '@/lib/forms/specs/broszura';
import { cmr } from '@/lib/forms/specs/cmr';
import { falc } from '@/lib/forms/specs/falc';
import { inne } from '@/lib/forms/specs/inne';
import { opak } from '@/lib/forms/specs/opak';
import {
  PRODUCT_KEYS,
  type Localized,
  type ProductConfig,
  type ProductKey,
  type SpecField,
  type SpecRow,
} from '@/lib/forms/specs/shared';

export { PRODUCT_KEYS };
export type { SpecField };

const PRODUCTS: Record<ProductKey, ProductConfig> = { broszura, falc, cmr, opak, inne };

const UNITS: Record<'copies' | 'pads' | 'pages', Localized> = {
  copies: { pl: 'egz.', en: 'copies', de: 'Exemplare' },
  pads: { pl: 'bloczków', en: 'pads', de: 'Blöcke' },
  pages: { pl: 'str.', en: 'pages', de: 'Seiten' },
};

export function getProduct(key: string): ProductConfig | undefined {
  return Object.hasOwn(PRODUCTS, key) ? PRODUCTS[key as ProductKey] : undefined;
}

/** Domyślne wartości pól produktu (rekord id → string, jak w formularzu). */
export function defaultSpec(key: string): Record<string, string> {
  const product = getProduct(key);
  if (!product) return {};
  return Object.fromEntries(product.fields.map((field) => [field.id, field.default]));
}

function unitFor(key: ProductKey, fieldId: string): Localized | undefined {
  if (fieldId === 'strony') return UNITS.pages;
  if (fieldId !== 'naklad') return undefined;
  return key === 'cmr' ? UNITS.pads : UNITS.copies;
}

function formatValue(input: { key: ProductKey; field: SpecField; raw: string; lang: Lang }): string {
  const { key, field, raw, lang } = input;
  if (field.kind === 'select') {
    const match = field.options?.find((item) => item.value === raw);
    return match ? match.label[lang] : raw;
  }
  const unit = unitFor(key, field.id);
  return unit ? `${raw} ${unit[lang]}` : raw;
}

/** Wiersze karty zlecenia: etykieta pola i czytelna wartość (opcja lub liczba z jednostką). */
export function formatSpecRows(key: string, spec: Record<string, string>, lang: Lang): SpecRow[] {
  const product = getProduct(key);
  if (!product) return [];
  const rows: SpecRow[] = [];
  for (const field of product.fields) {
    const raw = spec[field.id];
    if (!raw) continue;
    rows.push({
      label: field.label[lang],
      value: formatValue({ key: product.key, field, raw, lang }),
    });
  }
  return rows;
}
