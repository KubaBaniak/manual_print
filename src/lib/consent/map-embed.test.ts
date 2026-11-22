import { describe, expect, it } from 'vitest';

import { categoriesFromEvent, categoriesWithExternal, hasExternalConsent, MAP_EMBED_SRC } from './map-embed';

describe('hasExternalConsent', () => {
  it('is true only when the external category is accepted', () => {
    expect(hasExternalConsent(['necessary', 'external'])).toBe(true);
    expect(hasExternalConsent(['necessary', 'analytics'])).toBe(false);
    expect(hasExternalConsent([])).toBe(false);
    expect(hasExternalConsent(undefined)).toBe(false);
  });
});

describe('categoriesWithExternal', () => {
  it('keeps previously accepted categories and adds external', () => {
    expect(categoriesWithExternal(['necessary', 'analytics'])).toEqual([
      'necessary',
      'analytics',
      'external',
    ]);
  });

  it('does not duplicate an already accepted external category', () => {
    expect(categoriesWithExternal(['necessary', 'external'])).toEqual(['necessary', 'external']);
  });

  it('handles missing preferences and does not mutate its input', () => {
    const accepted = ['necessary'];
    expect(categoriesWithExternal(undefined)).toEqual(['external']);
    categoriesWithExternal(accepted);
    expect(accepted).toEqual(['necessary']);
  });
});

describe('categoriesFromEvent', () => {
  it('reads accepted categories from the CMP event detail', () => {
    expect(categoriesFromEvent({ cookie: { categories: ['necessary', 'external'] } })).toEqual([
      'necessary',
      'external',
    ]);
  });

  it('returns undefined for malformed details', () => {
    expect(categoriesFromEvent(undefined)).toBeUndefined();
    expect(categoriesFromEvent(null)).toBeUndefined();
    expect(categoriesFromEvent('cc:onConsent')).toBeUndefined();
    expect(categoriesFromEvent({ cookie: {} })).toBeUndefined();
    expect(categoriesFromEvent({ cookie: { categories: 'external' } })).toBeUndefined();
  });
});

describe('MAP_EMBED_SRC', () => {
  it('points at the official Google Maps embed without an API key', () => {
    expect(MAP_EMBED_SRC.startsWith('https://www.google.com/maps/embed?')).toBe(true);
    expect(MAP_EMBED_SRC).not.toContain('key=');
  });
});
