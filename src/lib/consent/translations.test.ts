import { describe, expect, it } from 'vitest';

import { deTranslation } from './translations-de';
import { enTranslation } from './translations-en';
import { plTranslation } from './translations-pl';

/** Zamienia wartości na typy, zostawiając tylko strukturę kluczy (tablice zachowują kształt elementu). */
function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shapeOf);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => [key, shapeOf(child)]),
    );
  }
  return typeof value;
}

describe('consent translations', () => {
  it('keeps the same key shape in PL, EN and DE', () => {
    const pl = shapeOf(plTranslation('/pl/polityka-prywatnosci/'));
    expect(shapeOf(enTranslation('/en/privacy-policy/'))).toEqual(pl);
    expect(shapeOf(deTranslation('/de/datenschutz/'))).toEqual(pl);
  });
});
