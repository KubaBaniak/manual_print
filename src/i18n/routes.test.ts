import { describe, expect, it } from 'vitest';

import { hasPage, pathOf, url } from '@/i18n/routes';

describe('url', () => {
  it('builds PL paths without a language prefix', () => {
    expect(url('pl', 'offer')).toBe('/oferta/');
  });

  it('prefixes EN and DE paths with the language', () => {
    expect(url('en', 'offer')).toBe('/en/offer/');
    expect(url('de', 'offer')).toBe('/de/angebot/');
  });

  it('returns the root for the PL home page and a prefixed root for others', () => {
    expect(url('pl', 'home')).toBe('/');
    expect(url('en', 'home')).toBe('/en/');
  });

  it('appends extra segments and keeps the trailing slash', () => {
    expect(url('en', 'offer', 'cmr-forms')).toBe('/en/offer/cmr-forms/');
  });

  it('throws for a page missing in the given language', () => {
    expect(() => url('en', 'careers')).toThrow();
  });
});

describe('pathOf', () => {
  it('has no leading or trailing slash', () => {
    expect(pathOf('de', 'contact', 'x')).toBe('de/kontakt/x');
    expect(pathOf('pl', 'home')).toBe('');
  });
});

describe('hasPage', () => {
  it('reports careers only in PL', () => {
    expect(hasPage('pl', 'careers')).toBe(true);
    expect(hasPage('en', 'careers')).toBe(false);
  });
});
