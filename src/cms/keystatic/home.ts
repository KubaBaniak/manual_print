// Pola strony głównej (singleton per język). Odpowiednik do odczytu: src/cms/schemas/home.ts.
import { fields } from '@keystatic/core';

import { imageField, stringList } from './fields';

const DEPTH = 3;

function text(label: string, multiline = false, description?: string) {
  return fields.text({ label, multiline, description });
}

/** Nadtytuł, nagłówek i wstęp sekcji, plus pola specyficzne dla sekcji. */
function section(label: string, extra: Parameters<typeof fields.object>[0] = {}) {
  return fields.object(
    {
      nadtytul: text('Nadtytuł (mała linia nad nagłówkiem)'),
      naglowek: fields.text({ label: 'Nagłówek', validation: { isRequired: true } }),
      lead: text('Wstęp', true),
      ...extra,
    },
    { label },
  );
}

const hero = section('Hero (góra strony)', {
  naglowekLinia2: text(
    'Nagłówek — druga linia (osobny wiersz)',
    false,
    'Druga linia nagłówka, wyświetlana w osobnym wierszu. Nagłówek H1 = pierwsza linia + druga linia.',
  ),
  przyciskKontakt: text('Przycisk „szybki kontakt” — tekst'),
  przyciskWycena: text('Przycisk „wycena” — tekst'),
  zdjecie: imageField({
    label: 'Zdjęcie',
    dir: 'home',
    depth: DEPTH,
    description:
      'Zdjęcie obok nagłówka. Wspólne dla wszystkich języków (EN i DE mogą wskazywać ten sam plik).',
  }),
  zdjecieAlt: text('Zdjęcie — opis dla niewidomych (alt)'),
  zdjeciePodpis: text('Zdjęcie — podpis pod zdjęciem (np. „Realizacja: instrukcje obsługi”)'),
  podpowiedzLupa: text('Podpowiedź przy zdjęciu (lupa rastra)'),
  plakietkaIso: text(
    'Plakietka ISO — tekst główny',
    false,
    'Tylko tekst główny. Linia z wystawcą i datą ważności pochodzi z kolekcji Certyfikaty.',
  ),
});

const offer = section('Sekcja „Oferta”', {
  notki: fields.array(
    fields.object({
      naglowek: fields.text({
        label: 'Wytłuszczony początek (np. „Studio DTP:”)',
        validation: { isRequired: true },
      }),
      tekst: fields.text({ label: 'Reszta zdania' }),
    }),
    { label: 'Pasek pod kartami (krótkie notki)', itemLabel: (item) => item.fields.naglowek.value },
  ),
});

const FEATURE_ICONS = [
  { label: 'Tarcza z ptaszkiem', value: 'tarcza' },
  { label: 'Kalendarz', value: 'kalendarz' },
  { label: 'Dokument i paczka', value: 'proces' },
  { label: 'Stos arkuszy', value: 'arkusze' },
] as const;

const FEATURE_COLORS = [
  { label: 'Cyjan', value: 'cyan' },
  { label: 'Magenta', value: 'magenta' },
  { label: 'Żółty', value: 'yellow' },
  { label: 'Czarny', value: 'ink' },
] as const;

const features = section('Sekcja „Na tym możesz polegać”', {
  karty: fields.array(
    fields.object({
      tytul: fields.text({ label: 'Tytuł', validation: { isRequired: true } }),
      opis: text('Opis', true),
      dowod: text('Krótki dowód (linia na dole karty)'),
      ikona: fields.select({
        label: 'Ikona',
        description: 'Ikona na karcie. Wybierz jedną z czterech dostępnych.',
        options: [...FEATURE_ICONS],
        defaultValue: 'tarcza',
      }),
      kolor: fields.select({
        label: 'Kolor akcentu',
        description: 'Kolor ikony i paska karty (kolory farb CMYK).',
        options: [...FEATURE_COLORS],
        defaultValue: 'cyan',
      }),
    }),
    { label: 'Karty', itemLabel: (item) => item.fields.tytul.value, validation: { length: { max: 4 } } },
  ),
});

const filePrep = section('Sekcja „Przygotowanie plików”', {
  leadDesktop: text(
    'Dodatkowe zdanie wstępu (tylko komputer)',
    false,
    'Dodatkowe zdanie po wstępie. Ukryte na telefonach.',
  ),
  wymagania: fields.array(
    fields.object({
      wartosc: fields.text({ label: 'Wartość (duży napis, np. CMYK)', validation: { isRequired: true } }),
      opis: text('Opis', true),
    }),
    {
      label: 'Cztery wymagania (skrót)',
      description: 'Pełna lista wymagań i powody odrzucenia są na stronie „Przygotowanie plików”.',
      itemLabel: (item) => item.fields.wartosc.value,
      validation: { length: { max: 4 } },
    },
  ),
});

const PROCESS_ICONS = [
  { label: 'Lupa (kontrola pliku)', value: 'magnifier' },
  { label: 'Wałki (druk)', value: 'rollers' },
  { label: 'Gilotyna (cięcie)', value: 'guillotine' },
  { label: 'Wzornik Pantone (oprawa)', value: 'pantone' },
  { label: 'Densytometr (kontrola)', value: 'densitometer' },
  { label: 'Kropla farby', value: 'ink' },
  { label: 'Paczka', value: 'box' },
] as const;

const process = section('Sekcja „Od pliku do paczki”', {
  etapy: fields.array(
    fields.object({
      nazwa: text('Etap'),
      ikona: fields.select({
        label: 'Ikona',
        description: 'Ikona na początku etapu.',
        options: [...PROCESS_ICONS],
        defaultValue: 'magnifier',
      }),
      miejsce: text('Stanowisko / maszyny (mała linia nad etapem)'),
      opis: text('Opis', true),
      zdjecie: imageField({
        label: 'Zdjęcie',
        dir: 'home/proces',
        depth: DEPTH,
        description: 'Opcjonalne zdjęcie etapu. Wspólne dla wszystkich języków.',
      }),
      zdjecieAlt: text(
        'Opis zdjęcia (alt i podpis)',
        false,
        'Krótko, co widać na zdjęciu. Gdy puste, użyjemy nazwy etapu.',
      ),
    }),
    { label: 'Etapy', itemLabel: (item) => item.fields.nazwa.value },
  ),
});

const video = section('Sekcja „Film”', {
  tytul: text('Tytuł filmu'),
  youtubeId: text('ID filmu YouTube (np. RZDFp_R8w24)'),
  linkTekst: text('Link pod wstępem — tekst'),
});

const iso = section('Sekcja ISO', {
  naglowekAkcent: text(
    'Nagłówek — wyróżnione słowo na końcu',
    false,
    'Wyróżnione ostatnie słowo nagłówka. Nie powtarzaj go w polu Nagłówek. Np. Nagłówek „Ten sam efekt w pierwszym i w ostatnim”, wyróżnione „egzemplarzu”.',
  ),
  punkty: stringList('Punkty', 'Punkt'),
});

const history = section('Sekcja „Historia”', {
  ciekawostka: text('Ciekawostka o czcionce (pod osią)', true),
});

const owner = fields.object(
  {
    imie: text('Imię i nazwisko'),
    opis: text('Stanowisko i opis', true),
    zdjecie: imageField({
      label: 'Zdjęcie',
      dir: 'home',
      depth: DEPTH,
      description: 'Portret przy historii. Wspólny dla wszystkich języków.',
    }),
    zdjecieAlt: text('Zdjęcie — opis dla niewidomych (alt)'),
  },
  { label: 'Właściciel (przy historii)' },
);

const careers = section('Sekcja „Kariera”', {
  przyciskPracuj: text('Przycisk „Oferty na Pracuj.pl” — tekst'),
  linkKariera: text('Link „Kariera w Manual Print” — tekst'),
});

const quote = section('Sekcja „Wycena”', {
  bezSpecyfikacji: text('Zdanie przy przycisku szybkiego kontaktu'),
});

export const homeFields = {
  hero,
  cechy: features,
  oferta: offer,
  realizacje: section('Sekcja „Realizacje”'),
  papiery: section('Sekcja „Dotknij papieru”'),
  pliki: filePrep,
  proces: process,
  film: video,
  iso,
  historia: history,
  wlasciciel: owner,
  kariera: careers,
  wycena: quote,
};
