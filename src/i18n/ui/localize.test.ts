import { describe, expect, it } from 'vitest';

import { localize } from '@/i18n/ui';

describe('localize', () => {
  const value = { pl: 'Oferta', en: 'Offer', de: 'Angebot' };

  it('returns the text in the requested language', () => {
    expect(localize(value, 'en')).toBe('Offer');
    expect(localize(value, 'de')).toBe('Angebot');
    expect(localize(value, 'pl')).toBe('Oferta');
  });

  it('falls back to PL when the translation is empty', () => {
    expect(localize({ pl: 'Oferta', en: '', de: '' }, 'en')).toBe('Oferta');
    expect(localize({ pl: 'Oferta', en: 'Offer', de: '' }, 'de')).toBe('Oferta');
  });

  it('returns an empty string for undefined', () => {
    expect(localize(undefined, 'en')).toBe('');
  });
});
