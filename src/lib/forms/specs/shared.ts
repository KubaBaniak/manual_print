// Typy i pomocnicze konstruktory pól specyfikacji wyceny.
import type { Lang } from '@/i18n/routes';

export const PRODUCT_KEYS = ['broszura', 'falc', 'cmr', 'opak', 'inne'] as const;
export type ProductKey = (typeof PRODUCT_KEYS)[number];
export type Localized = Record<Lang, string>;

export interface SpecOption {
  value: string;
  label: Localized;
}

export interface SpecField {
  id: string;
  kind: 'select' | 'number' | 'text';
  label: Localized;
  default: string;
  options?: SpecOption[];
  wide?: boolean;
}

export interface ProductConfig {
  key: ProductKey;
  name: Localized;
  fields: SpecField[];
}

export interface SpecRow {
  label: string;
  value: string;
}

export function t(pl: string, en: string, de: string): Localized {
  return { pl, en, de };
}

export function same(text: string): Localized {
  return { pl: text, en: text, de: text };
}

export function option(value: string, label: Localized): SpecOption {
  return { value, label };
}

export function selectField(
  input: Pick<SpecField, 'id' | 'label' | 'default' | 'options' | 'wide'>,
): SpecField {
  return { kind: 'select', ...input };
}

export function numberField(input: Pick<SpecField, 'id' | 'label' | 'default'>): SpecField {
  return { kind: 'number', ...input };
}

export function textField(input: Pick<SpecField, 'id' | 'label' | 'default'>): SpecField {
  return { kind: 'text', ...input };
}
