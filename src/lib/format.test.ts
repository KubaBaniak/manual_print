import { describe, expect, it } from 'vitest';

import { formatMessage, streetName, telHref } from '@/lib/format';

describe('formatMessage', () => {
  it('podstawia znane miejsca i zostawia nieznane', () => {
    expect(formatMessage('Krok {n} z 3, {x}', { n: 2 })).toBe('Krok 2 z 3, {x}');
  });

  it('nie interpretuje wartości jako szablonu', () => {
    expect(formatMessage('Na {mail}', { mail: '{n}$&' })).toBe('Na {n}$&');
  });
});

describe('streetName', () => {
  it('usuwa przedrostek „ul.”', () => {
    expect(streetName('ul. Przemysłowa 1')).toBe('Przemysłowa 1');
  });

  it('zostawia adres bez przedrostka', () => {
    expect(streetName('Rynek 5')).toBe('Rynek 5');
  });
});

describe('telHref', () => {
  it('zostawia tylko cyfry i plus', () => {
    expect(telHref('+48 62 720 14 20')).toBe('tel:+48627201420');
  });
});
