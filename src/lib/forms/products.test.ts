import { describe, expect, it } from 'vitest';

import { defaultSpec, formatSpecRows, getProduct, PRODUCT_KEYS } from '@/lib/forms/products';

const EXPECTED_FIELDS: Record<string, string[]> = {
  broszura: ['format', 'strony', 'naklad', 'srodek', 'okladka', 'zadruk', 'oprawa'],
  falc: ['format', 'arkusz', 'naklad', 'papier', 'zadruk', 'falc'],
  cmr: ['wariant', 'naklad', 'nadruk', 'papier', 'numer', 'rewers'],
  opak: ['typ', 'wymiar', 'naklad', 'karton', 'zadruk', 'uszl'],
  inne: ['co', 'format', 'naklad', 'zadruk'],
};

describe('getProduct', () => {
  it('exposes all five products with translated names', () => {
    expect(PRODUCT_KEYS).toHaveLength(5);
    for (const key of PRODUCT_KEYS) {
      const product = getProduct(key);
      expect(product?.name.pl).toBeTruthy();
      expect(product?.name.en).toBeTruthy();
      expect(product?.name.de).toBeTruthy();
    }
  });

  it('lists the mockup fields for every product', () => {
    for (const [key, ids] of Object.entries(EXPECTED_FIELDS)) {
      expect(getProduct(key)?.fields.map((field) => field.id)).toEqual(ids);
    }
  });

  it('returns undefined for an unknown product', () => {
    expect(getProduct('plakat')).toBeUndefined();
  });

  it('uses stable option keys instead of Polish labels', () => {
    const format = getProduct('broszura')?.fields.find((field) => field.id === 'format');
    expect(format?.options?.map((option) => option.value)).toEqual(['a5', 'a4', 'a6', 'b5', 'other']);
  });
});

describe('defaultSpec', () => {
  it('fills every field with the mockup default', () => {
    expect(defaultSpec('broszura')).toEqual({
      format: 'a5',
      strony: '48',
      naklad: '2000',
      srodek: 'offset-80',
      okladka: '200g',
      zadruk: 'mono',
      oprawa: 'saddle',
    });
    expect(defaultSpec('cmr')).toMatchObject({ wariant: 'v1', naklad: '50' });
  });

  it('returns an empty record for an unknown product', () => {
    expect(defaultSpec('plakat')).toEqual({});
  });
});

describe('formatSpecRows', () => {
  it('formats labels, option labels and units in Polish', () => {
    const rows = formatSpecRows('broszura', defaultSpec('broszura'), 'pl');
    expect(rows[0]).toEqual({ label: 'Format po złożeniu', value: 'A5 (148 × 210 mm)' });
    expect(rows.find((row) => row.label === 'Liczba stron')).toEqual({
      label: 'Liczba stron',
      value: '48 str.',
    });
    expect(rows.find((row) => row.label === 'Nakład')).toEqual({
      label: 'Nakład',
      value: '2000 egz.',
    });
    expect(rows.find((row) => row.label === 'Oprawa')).toEqual({
      label: 'Oprawa',
      value: 'zeszytowa (drut)',
    });
  });

  it('uses bloczków for the CMR print run', () => {
    expect(formatSpecRows('cmr', { naklad: '50' }, 'pl')).toEqual([
      { label: 'Liczba bloczków', value: '50 bloczków' },
    ]);
  });

  it('translates labels, option labels and units', () => {
    const rows = formatSpecRows('broszura', { format: 'a5', naklad: '2000', oprawa: 'perfect' }, 'en');
    expect(rows).toEqual([
      { label: 'Format after folding', value: 'A5 (148 × 210 mm)' },
      { label: 'Print run', value: '2000 copies' },
      { label: 'Binding', value: 'perfect bound' },
    ]);
    const german = formatSpecRows('broszura', { naklad: '2000', strony: '48' }, 'de');
    expect(german.map((row) => row.value)).toEqual(['48 Seiten', '2000 Exemplare']);
  });

  it('skips missing fields and falls back to the raw unknown option value', () => {
    const rows = formatSpecRows('broszura', { format: 'custom', naklad: '' }, 'pl');
    expect(rows).toEqual([{ label: 'Format po złożeniu', value: 'custom' }]);
    expect(formatSpecRows('plakat', {}, 'pl')).toEqual([]);
  });
});
