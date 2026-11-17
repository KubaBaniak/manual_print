import { describe, expect, it } from 'vitest';

import { productForService, quoteHref } from '@/lib/content/service-product';

describe('productForService', () => {
  it('maps every current service to a product', () => {
    expect(productForService('instrukcje-obslugi')).toBe('broszura');
    expect(productForService('druki-cmr')).toBe('cmr');
    expect(productForService('opakowania')).toBe('opak');
  });

  it('returns undefined for unknown keys and prototype names', () => {
    expect(productForService('nieznana')).toBeUndefined();
    expect(productForService('toString')).toBeUndefined();
  });
});

describe('quoteHref', () => {
  it('links to the home quote section with the product', () => {
    expect(quoteHref('pl', 'cmr')).toBe('/?produkt=cmr#wycena');
    expect(quoteHref('en', 'opak')).toBe('/en/?produkt=opak#wycena');
  });

  it('omits the query without a product', () => {
    expect(quoteHref('de')).toBe('/de/#wycena');
  });
});
