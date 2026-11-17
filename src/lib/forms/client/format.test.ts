import { describe, expect, it } from 'vitest';

import { formatMessage, splitLink } from '@/lib/forms/client/format';

describe('formatMessage', () => {
  it('podstawia znane miejsca i zostawia nieznane', () => {
    expect(formatMessage('Krok {n} z 3, {x}', { n: 2 })).toBe('Krok 2 z 3, {x}');
  });

  it('nie interpretuje wartości jako szablonu', () => {
    expect(formatMessage('Na {mail}', { mail: '{n}$&' })).toBe('Na {n}$&');
  });
});

describe('splitLink', () => {
  it('dzieli wokół {link}', () => {
    expect(splitLink('Szczegóły w {link}.')).toEqual({ before: 'Szczegóły w ', after: '.' });
  });

  it('bez {link} zwraca cały tekst jako początek', () => {
    expect(splitLink('Tekst')).toEqual({ before: 'Tekst', after: '' });
  });
});
