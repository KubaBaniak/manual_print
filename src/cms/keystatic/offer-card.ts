// Pola karty usługi w sekcji „Oferta” (strona główna). Odczyt: src/cms/schemas/offer-card.ts.
import { fields } from '@keystatic/core';

import { BINDING_TYPES, COPY_COLORS } from '@/cms/offer-options';

import { specRowsField, stringList } from './fields';

const BINDING_LABELS: Record<(typeof BINDING_TYPES)[number], string> = {
  zeszytowa: 'Zeszytowa (szyta drutem)',
  klejona: 'Klejona',
  spiralna: 'Spiralna',
};

const COPY_LABELS: Record<(typeof COPY_COLORS)[number], string> = {
  bialy: 'Biały (oryginał)',
  czerwony: 'Czerwony',
  niebieski: 'Niebieski',
  zolty: 'Żółty',
  zielony: 'Zielony',
};

function options<T extends string>(values: readonly T[], labels: Record<T, string>) {
  return values.map((value) => ({ label: labels[value], value }));
}

export const offerCardField = fields.object(
  {
    znacznik: fields.text({
      label: 'Plakietka (np. „Produkt flagowy”)',
      description: 'Niepusta: karta jest szeroka i ma układ flagowy. Zwykle tylko jedna usługa.',
    }),
    etykieta: fields.text({ label: 'Etykieta nad nagłówkiem (np. „Branża transportowa”)' }),
    opis: fields.text({
      label: 'Opis na karcie',
      description: 'Puste = krótki opis usługi.',
      multiline: true,
    }),
    przyciski: fields.array(
      fields.object({
        produkt: fields.text({
          label: 'Klucz produktu w formularzu wyceny',
          description: 'Np. broszura, falc, cmr, opak. Wybiera produkt w formularzu.',
          validation: { isRequired: true },
        }),
        tekst: fields.text({ label: 'Tekst (np. „Wycena broszury”)', validation: { isRequired: true } }),
      }),
      { label: 'Przyciski „Wycena …”', itemLabel: (item) => item.fields.tekst.value },
    ),
    specyfikacje: fields.array(
      fields.object({
        tytul: fields.text({ label: 'Tytuł grupy (opcjonalnie)' }),
        wiersze: specRowsField('Wiersze'),
      }),
      { label: 'Specyfikacje na karcie', itemLabel: (item) => item.fields.tytul.value || 'Specyfikacja' },
    ),
    oprawy: fields.array(
      fields.object({
        typ: fields.select({
          label: 'Rodzaj (decyduje o rysunku)',
          options: options(BINDING_TYPES, BINDING_LABELS),
          defaultValue: 'zeszytowa',
        }),
        nazwa: fields.text({ label: 'Nazwa', validation: { isRequired: true } }),
        opis: fields.text({ label: 'Krótki opis' }),
      }),
      { label: 'Rodzaje oprawy', itemLabel: (item) => item.fields.nazwa.value },
    ),
    kopie: fields.array(
      fields.select({
        label: 'Kolor kartki',
        options: options(COPY_COLORS, COPY_LABELS),
        defaultValue: 'bialy',
      }),
      { label: 'Kolory kopii (pasek papieru samokopiującego)', itemLabel: (item) => item.value },
    ),
    uszlachetnienia: stringList('Uszlachetnienia', 'Uszlachetnienie'),
  },
  { label: 'Karta w sekcji „Oferta” (strona główna)' },
);
