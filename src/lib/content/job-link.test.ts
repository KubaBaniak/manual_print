import { describe, expect, it } from 'vitest';

import { pracujLink } from '@/lib/content/job-link';

describe('pracujLink', () => {
  it('zwraca adres https', () => {
    expect(pracujLink(' https://www.pracuj.pl/praca/x,1 ')).toBe('https://www.pracuj.pl/praca/x,1');
  });

  it('pomija brak, pusty tekst i spacje', () => {
    expect(pracujLink(undefined)).toBeUndefined();
    expect(pracujLink(null)).toBeUndefined();
    expect(pracujLink('')).toBeUndefined();
    expect(pracujLink('   ')).toBeUndefined();
  });

  it('odrzuca adresy inne niż http(s)', () => {
    expect(pracujLink('javascript:alert(1)')).toBeUndefined();
    expect(pracujLink('pracuj.pl/oferta')).toBeUndefined();
  });
});
