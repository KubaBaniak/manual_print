import { describe, expect, it } from 'vitest';

import { splitLink } from '@/lib/forms/client/format';

describe('splitLink', () => {
  it('dzieli wokół {link}', () => {
    expect(splitLink('Szczegóły w {link}.')).toEqual({ before: 'Szczegóły w ', after: '.' });
  });

  it('bez {link} zwraca cały tekst jako początek', () => {
    expect(splitLink('Tekst')).toEqual({ before: 'Tekst', after: '' });
  });
});
