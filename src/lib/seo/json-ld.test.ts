import { describe, expect, it } from 'vitest';

import type { Company } from '@/lib/content/queries';
import { localBusiness } from '@/lib/seo/json-ld';

const company = {
  nazwaKrotka: 'Manual Print',
  nazwaPelna: 'Manual Print Sp. z o.o.',
  email: 'biuro@example.pl',
  nip: '1234567890',
  facebook: '',
  youtube: '',
  telefony: [
    { numer: '+48 62 000 00 00', opis: { pl: 'Biuro', en: 'Office', de: 'Büro' } },
    { numer: '+48 500 000 000', opis: { pl: 'Komórka', en: 'Mobile', de: 'Mobil' } },
  ],
  drukarnia: { ulica: 'ul. Testowa 1', kodMiasto: '63-200 Jarocin' },
} as unknown as Company;

describe('localBusiness', () => {
  it('lists every phone number and the address parts', () => {
    const data = localBusiness(company);
    expect(data['telephone']).toEqual(['+48 62 000 00 00', '+48 500 000 000']);
    expect(data['address']).toMatchObject({ postalCode: '63-200', addressLocality: 'Jarocin' });
  });

  it('adds opening hours Monday to Friday 8:00-16:00', () => {
    expect(localBusiness(company)['openingHoursSpecification']).toMatchObject({
      opens: '08:00',
      closes: '16:00',
    });
  });

  it('adds logo and image, image falling back to the logo', () => {
    const data = localBusiness(company, { logo: 'https://x.pl/logo.png' });
    expect(data['logo']).toBe('https://x.pl/logo.png');
    expect(data['image']).toBe('https://x.pl/logo.png');
    expect(localBusiness(company, { logo: 'l', image: 'i' })['image']).toBe('i');
  });
});
