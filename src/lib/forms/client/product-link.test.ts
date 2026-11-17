import { describe, expect, it } from 'vitest';

import { productFromSearch, toProductKey } from '@/lib/forms/client/product-link';

describe('toProductKey', () => {
  it('accepts known product keys only', () => {
    expect(toProductKey('cmr')).toBe('cmr');
    expect(toProductKey('CMR')).toBeUndefined();
    expect(toProductKey('')).toBeUndefined();
    expect(toProductKey(null)).toBeUndefined();
    expect(toProductKey(undefined)).toBeUndefined();
  });
});

describe('productFromSearch', () => {
  it('reads ?produkt=', () => {
    expect(productFromSearch('?produkt=opak')).toBe('opak');
    expect(productFromSearch('?a=1&produkt=falc')).toBe('falc');
  });

  it('ignores unknown values and other params', () => {
    expect(productFromSearch('?produkt=ulotka')).toBeUndefined();
    expect(productFromSearch('?product=opak')).toBeUndefined();
    expect(productFromSearch('')).toBeUndefined();
  });
});
