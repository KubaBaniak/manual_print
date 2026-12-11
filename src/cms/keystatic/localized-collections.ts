// Długie treści: osobny wpis na każdy język, połączone „kluczem tłumaczenia”.
// Ścieżka: src/content/<typ>/<lang>/<slug>.mdoc → 3 katalogi do src/.
import { collection, fields } from '@keystatic/core';

import {
  SERVICE_ICON_OPTIONS,
  imageField,
  orderField,
  perLanguage,
  richTextField,
  seoFields,
  specRowsField,
  translationKeyField,
} from './fields';
import { offerCardField } from './offer-card';

const DEPTH = 3;

export const uslugi = perLanguage('uslugi', (lang) =>
  collection({
    label: `Usługi (${lang.toUpperCase()})`,
    slugField: 'tytul',
    path: `src/content/uslugi/${lang}/*`,
    format: { contentField: 'tresc' },
    columns: ['kolejnosc'],
    schema: {
      tytul: fields.slug({ name: { label: 'Nazwa usługi', validation: { isRequired: true } } }),
      naglowek: fields.text({ label: 'Nagłówek H1 (opcjonalnie, dłuższy niż nazwa na karcie)' }),
      klucz: translationKeyField,
      ikona: fields.select({ label: 'Ikona', options: SERVICE_ICON_OPTIONS, defaultValue: 'magnifier' }),
      lead: fields.text({
        label: 'Krótki opis (karta, nagłówek)',
        multiline: true,
        validation: { length: { max: 280 } },
      }),
      zdjecie: imageField({ label: 'Zdjęcie główne', dir: 'uslugi', depth: DEPTH }),
      zdjecieAlt: fields.text({ label: 'Tekst alternatywny zdjęcia głównego' }),
      specyfikacja: specRowsField(),
      karta: offerCardField,
      faq: fields.array(
        fields.object({
          pytanie: fields.text({ label: 'Pytanie' }),
          odpowiedz: fields.text({ label: 'Odpowiedź', multiline: true }),
        }),
        { label: 'Najczęstsze pytania', itemLabel: (item) => item.fields.pytanie.value },
      ),
      wyrozniona: fields.checkbox({ label: 'Pokaż na stronie głównej', defaultValue: true }),
      kolejnosc: orderField,
      seo: seoFields('uslugi', DEPTH),
      tresc: richTextField('Treść', 'uslugi', DEPTH),
    },
  }),
);

export const poradnik = perLanguage('poradnik', (lang) =>
  collection({
    label: `Poradnik / artykuły (${lang.toUpperCase()})`,
    slugField: 'tytul',
    path: `src/content/poradnik/${lang}/*`,
    format: { contentField: 'tresc' },
    columns: ['data'],
    schema: {
      tytul: fields.slug({ name: { label: 'Tytuł', validation: { isRequired: true } } }),
      naglowek: fields.text({ label: 'Nagłówek H1 (opcjonalnie, dłuższy niż nazwa na karcie)' }),
      klucz: translationKeyField,
      data: fields.date({
        label: 'Data publikacji',
        defaultValue: { kind: 'today' },
        validation: { isRequired: true },
      }),
      lead: fields.text({ label: 'Zajawka', multiline: true, validation: { length: { max: 300 } } }),
      okladka: imageField({ label: 'Okładka', dir: 'poradnik', depth: DEPTH }),
      szkic: fields.checkbox({ label: 'Szkic (nie publikuj)', defaultValue: false }),
      seo: seoFields('poradnik', DEPTH),
      tresc: richTextField('Treść', 'poradnik', DEPTH),
    },
  }),
);
