import { describe, expect, it } from 'vitest';

import { getUi } from '@/i18n/ui';
import type { Company } from '@/lib/content/queries';
import { article, localBusiness, trailJsonLd } from '@/lib/seo/json-ld';

const SITE = new URL('https://www.manualprint.pl');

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

  it('adds geo, region, area served, contact point and sameAs profiles', () => {
    const data = localBusiness({ ...company, youtube: 'https://www.youtube.com/@x' });
    expect(data['geo']).toMatchObject({ latitude: 51.9731578, longitude: 17.5045864 });
    expect(data['address']).toMatchObject({ addressRegion: 'wielkopolskie' });
    expect(data['areaServed']).toHaveLength(3);
    expect(data['contactPoint']).toMatchObject({
      contactType: 'customer service',
      telephone: '+48 62 000 00 00',
      email: 'biuro@example.pl',
      availableLanguage: ['pl', 'en', 'de'],
    });
    expect(data['sameAs']).toEqual([
      'https://www.youtube.com/@x',
      'https://maps.google.com/?cid=4476293043413349916',
    ]);
  });

  it('adds logo and image, image falling back to the logo', () => {
    const data = localBusiness(company, { logo: 'https://x.pl/logo.png' });
    expect(data['logo']).toBe('https://x.pl/logo.png');
    expect(data['image']).toBe('https://x.pl/logo.png');
    expect(localBusiness(company, { logo: 'l', image: 'i' })['image']).toBe('i');
  });
});

describe('trailJsonLd', () => {
  it('adds home and parent pages before the current page, in order', () => {
    const data = trailJsonLd({
      site: SITE,
      lang: 'en',
      parents: ['offer'],
      current: ['CMR forms', '/en/offer/cmr-forms/'],
    });
    const ui = getUi('en');
    expect(data).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: ui.nav.home, item: 'https://www.manualprint.pl/en/' },
        { position: 2, name: ui.nav.offer, item: 'https://www.manualprint.pl/en/offer/' },
        {
          position: 3,
          name: 'CMR forms',
          item: 'https://www.manualprint.pl/en/offer/cmr-forms/',
        },
      ],
    });
  });

  it('builds a two-item trail for a page directly under home', () => {
    const data = trailJsonLd({ site: SITE, lang: 'pl', current: ['Kontakt', '/kontakt/'] });
    expect(data['itemListElement']).toHaveLength(2);
    expect(data).toMatchObject({ itemListElement: [{}, { name: 'Kontakt' }] });
  });
});

describe('article', () => {
  it('describes the article and points author and publisher at the business', () => {
    const data = article({
      title: 'Spad w druku',
      datePublished: new Date('2026-11-17T00:00:00Z'),
      url: 'https://x.pl/poradnik/spad/',
      lang: 'pl',
    });
    expect(data['@type']).toBe('Article');
    expect(data['headline']).toBe('Spad w druku');
    expect(data['datePublished']).toBe('2026-11-17T00:00:00.000Z');
    expect(data['publisher']).toMatchObject({ name: 'Manual Print' });
  });
});
