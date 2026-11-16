// Dane wspólne dla wszystkich języków: jeden wpis, krótkie teksty jako { pl, en, de }.
// Ścieżka: src/content/<typ>/<slug>.yaml → 2 katalogi do src/.
import { collection, fields } from '@keystatic/core';

import { imageField, localizedText, orderField, specRowsField } from './fields';

const DEPTH = 2;

export const papiery = collection({
  label: 'Papiery („Dotknij papieru”)',
  slugField: 'nazwa',
  path: 'src/content/papiery/*',
  columns: ['kolejnosc'],
  schema: {
    nazwa: fields.slug({ name: { label: 'Nazwa (np. „Kraft brązowy”)' } }),
    nazwaL10n: localizedText('Nazwa wyświetlana'),
    nazwaKrotka: localizedText('Nazwa na próbniku (krótka, np. „Offset”)', { optional: true }),
    rodzaj: fields.select({
      label: 'Rodzaj',
      options: [
        { label: 'Offsetowy (niepowlekany)', value: 'offsetowy' },
        { label: 'Offsetowy okładkowy', value: 'offsetowy-okladkowy' },
        { label: 'Kredowy błysk', value: 'kreda-blysk' },
        { label: 'Kredowy mat', value: 'kreda-mat' },
        { label: 'Samokopiujący', value: 'samokopiujacy' },
        { label: 'Karton', value: 'karton' },
        { label: 'Kraft', value: 'kraft' },
        { label: 'Ozdobny / strukturalny', value: 'ozdobny' },
      ],
      defaultValue: 'offsetowy',
    }),
    rodzajOpis: localizedText('Rodzaj słownie (np. „Powlekany, matowy”)', { optional: true }),
    etykieta: localizedText('Podpis na próbniku (np. „mat” albo „50–80 g/m²”)', { optional: true }),
    zakresGramatur: fields.object(
      {
        od: fields.integer({ label: 'Od (g/m²)', validation: { min: 1 } }),
        do: fields.integer({ label: 'Do (g/m²)', validation: { min: 1 } }),
      },
      { label: 'Zakres na osi gramatur', description: 'Podświetla kreski osi; puste = z listy gramatur.' },
    ),
    gramatury: fields.array(fields.integer({ label: 'g/m²' }), {
      label: 'Dostępne gramatury (g/m²)',
      itemLabel: (item) => `${item.value} g/m²`,
    }),
    gramaturyOpis: localizedText('Gramatury — opis (gdy nie da się podać listy, np. „do 450 g/m²”)', {
      optional: true,
    }),
    chlonnosc: fields.select({
      label: 'Chłonność farby',
      options: [
        { label: 'Niska', value: 'niska' },
        { label: 'Średnia', value: 'srednia' },
        { label: 'Wysoka', value: 'wysoka' },
      ],
      defaultValue: 'srednia',
    }),
    zdjecieMakro: imageField({ label: 'Zdjęcie makro struktury', dir: 'papiery', depth: DEPTH }),
    opis: localizedText('Jak zachowuje się farba', { multiline: true }),
    zastosowania: localizedText('Polecane zastosowania'),
    kolejnosc: orderField,
  },
});

export const maszyny = collection({
  label: 'Park maszynowy',
  slugField: 'nazwa',
  path: 'src/content/maszyny/*',
  columns: ['kolejnosc'],
  schema: {
    nazwa: fields.slug({ name: { label: 'Model (np. „Heidelberg Speedmaster…”)' } }),
    producent: fields.text({ label: 'Producent' }),
    typ: fields.select({
      label: 'Typ',
      options: [
        { label: 'Maszyna offsetowa', value: 'offset' },
        { label: 'Druk cyfrowy', value: 'cyfrowa' },
        { label: 'Falcerka', value: 'falcerka' },
        { label: 'Krajarka / gilotyna', value: 'gilotyna' },
        { label: 'Oprawa zeszytowa', value: 'oprawa-zeszytowa' },
        { label: 'Oprawa klejona', value: 'oprawa-klejona' },
        { label: 'Inne', value: 'inne' },
      ],
      defaultValue: 'offset',
    }),
    parametry: specRowsField('Parametry'),
    opis: localizedText('Opis', { multiline: true }),
    zdjecie: imageField({ label: 'Zdjęcie', dir: 'maszyny', depth: DEPTH }),
    kolejnosc: orderField,
  },
});

export const historia = collection({
  label: 'Historia (oś czasu)',
  slugField: 'nazwa',
  path: 'src/content/historia/*',
  columns: ['rok'],
  parseSlugForSort: (slug) => Number.parseInt(slug, 10) || 0,
  schema: {
    nazwa: fields.slug({ name: { label: 'Rok + skrót (np. „1902 założenie”)' } }),
    rok: fields.integer({ label: 'Rok', validation: { isRequired: true } }),
    tytul: localizedText('Tytuł'),
    opis: localizedText('Opis', { multiline: true }),
    zdjecie: imageField({ label: 'Zdjęcie archiwalne', dir: 'historia', depth: DEPTH }),
  },
});

export const realizacje = collection({
  label: 'Realizacje',
  slugField: 'nazwa',
  path: 'src/content/realizacje/*',
  columns: ['kolejnosc', 'rok'],
  schema: {
    nazwa: fields.slug({ name: { label: 'Nazwa robocza' } }),
    tytul: localizedText('Tytuł'),
    opis: localizedText('Opis', { multiline: true }),
    podpis: localizedText('Krótki podpis na kafelku (technologia, branża)', { optional: true }),
    kategoria: fields.select({
      label: 'Kategoria',
      options: [
        { label: 'Instrukcje obsługi', value: 'instrukcje' },
        { label: 'Druki CMR', value: 'cmr' },
        { label: 'Opakowania', value: 'opakowania' },
        { label: 'Inne', value: 'inne' },
      ],
      defaultValue: 'inne',
    }),
    rok: fields.integer({ label: 'Rok' }),
    specyfikacja: specRowsField(),
    zdjecia: fields.array(
      fields.object({
        zdjecie: imageField({ label: 'Zdjęcie', dir: 'realizacje', depth: DEPTH, required: true }),
        alt: localizedText('Opis zdjęcia (alt)'),
      }),
      {
        label: 'Zdjęcia',
        itemLabel: (item) => item.fields.alt.fields.pl.value || 'zdjęcie',
        validation: { length: { min: 1 } },
      },
    ),
    wyroznione: fields.checkbox({ label: 'Pokaż na stronie głównej', defaultValue: false }),
    kolejnosc: orderField,
  },
});
