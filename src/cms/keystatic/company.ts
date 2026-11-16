// Dane firmy, certyfikaty i oferty pracy (tylko PL: rekrutacja lokalna).
import { collection, fields, singleton } from '@keystatic/core';

import { localizedText, stringList } from './fields';

function certificatePdf(lang: string) {
  return fields.file({
    label: `PDF (${lang})`,
    directory: 'public/pliki/certyfikaty',
    publicPath: '/pliki/certyfikaty/',
  });
}

export const certyfikaty = collection({
  label: 'Certyfikaty',
  slugField: 'nazwa',
  path: 'src/content/certyfikaty/*',
  schema: {
    nazwa: fields.slug({ name: { label: 'Nazwa (np. „ISO 9001:2015”)' } }),
    numer: fields.text({ label: 'Numer certyfikatu' }),
    jednostka: fields.text({ label: 'Jednostka certyfikująca' }),
    jednostkaSkrot: fields.text({ label: 'Skrót jednostki (plakietka w hero, np. „URS”)' }),
    akredytacja: fields.text({ label: 'Akredytacja (plakietka w hero, np. „UKAS”)' }),
    zakres: localizedText('Zakres certyfikacji', { multiline: true }),
    waznyOd: fields.date({ label: 'Ważny od' }),
    waznyDo: fields.date({ label: 'Ważny do' }),
    // Decyzja 11.2026: na stronie bez PDF i skanu. Pola zostają na przyszłość.
    plikPl: certificatePdf('PL'),
    plikEn: certificatePdf('EN'),
    plikDe: certificatePdf('DE'),
  },
});

export const ofertyPracy = collection({
  label: 'Oferty pracy',
  slugField: 'stanowisko',
  path: 'src/content/oferty-pracy/*',
  format: { contentField: 'tresc' },
  columns: ['aktywna'],
  schema: {
    stanowisko: fields.slug({ name: { label: 'Stanowisko', validation: { isRequired: true } } }),
    aktywna: fields.checkbox({ label: 'Aktywna (widoczna na stronie)', defaultValue: true }),
    dataPublikacji: fields.date({
      label: 'Data publikacji',
      description: 'Google pokazuje ofertę w wynikach „Praca” tylko z tą datą.',
      defaultValue: { kind: 'today' },
      validation: { isRequired: true },
    }),
    miejsce: fields.text({ label: 'Miejsce pracy', defaultValue: 'Jarocin' }),
    wymiar: fields.select({
      label: 'Wymiar',
      options: [
        { label: 'Pełny etat', value: 'pelny' },
        { label: 'Część etatu', value: 'czesc' },
        { label: 'Praca zmianowa', value: 'zmianowa' },
      ],
      defaultValue: 'pelny',
    }),
    obowiazki: stringList('Obowiązki', 'Obowiązek'),
    wymagania: stringList('Wymagania', 'Wymaganie'),
    oferujemy: stringList('Oferujemy', 'Punkt'),
    linkPracuj: fields.url({ label: 'Link do ogłoszenia na Pracuj.pl' }),
    tresc: fields.markdoc({ label: 'Dodatkowe informacje' }),
  },
});

export const firma = singleton({
  label: 'Dane firmy',
  path: 'src/content/global/firma',
  schema: {
    nazwaKrotka: fields.text({ label: 'Nazwa (krótka)', defaultValue: 'Manual Print' }),
    nazwaPelna: fields.text({ label: 'Pełna nazwa (KRS)', defaultValue: 'Manual Print Sp. z o.o.' }),
    drukarnia: fields.object(
      {
        ulica: fields.text({ label: 'Ulica', defaultValue: 'ul. Św. Ducha 13' }),
        kodMiasto: fields.text({ label: 'Kod i miasto', defaultValue: '63-200 Jarocin' }),
      },
      { label: 'Adres drukarni (kontakt, mapa, odbiór)' },
    ),
    siedziba: fields.object(
      {
        ulica: fields.text({ label: 'Ulica', defaultValue: 'ul. Św. Ducha 13' }),
        kodMiasto: fields.text({ label: 'Kod i miasto', defaultValue: '63-200 Jarocin' }),
      },
      { label: 'Siedziba (z KRS)' },
    ),
    sad: fields.text({ label: 'Sąd rejestrowy', multiline: true }),
    krs: fields.text({ label: 'KRS' }),
    nip: fields.text({ label: 'NIP' }),
    regon: fields.text({ label: 'REGON' }),
    kapital: fields.text({ label: 'Kapitał zakładowy', defaultValue: '5 000,00 zł' }),
    email: fields.text({ label: 'E-mail', defaultValue: 'biuro@manualprint.pl' }),
    telefony: fields.array(
      fields.object({ opis: localizedText('Opis (np. „Biuro”)'), numer: fields.text({ label: 'Numer' }) }),
      { label: 'Telefony', itemLabel: (item) => item.fields.numer.value },
    ),
    godziny: localizedText('Godziny pracy', { optional: true }),
    mapaUrl: fields.url({ label: 'Link do mapy' }),
    facebook: fields.url({ label: 'Facebook' }),
    youtube: fields.url({ label: 'YouTube (kanał lub film)' }),
    kontoBankowe: fields.text({ label: 'Konto bankowe (opcjonalnie, strona kontakt)' }),
  },
});
