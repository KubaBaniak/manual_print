import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { productForService, quoteHref } from '@/lib/content/service-product';

describe('productForService', () => {
  it('maps every current service to a product', () => {
    expect(productForService('instrukcje')).toBe('broszura');
    expect(productForService('cmr')).toBe('cmr');
    expect(productForService('opakowania')).toBe('opak');
  });

  it('maps the real `klucz` of every service file in the content', () => {
    const dir = 'src/content/uslugi/pl';
    for (const file of readdirSync(dir)) {
      const klucz = /^klucz:\s*(\S+)/m.exec(readFileSync(`${dir}/${file}`, 'utf8'))?.[1] ?? '';
      expect(productForService(klucz), file).toBeDefined();
    }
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
