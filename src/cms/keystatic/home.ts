// Pola strony głównej (singleton per język). Odpowiednik do odczytu: src/cms/schemas/home.ts.
import { fields } from '@keystatic/core';

import { imageField, stringList } from './fields';

const DEPTH = 3;

function text(label: string, multiline = false) {
  return fields.text({ label, multiline });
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
  naglowekLinia2: text('Nagłówek — druga linia (osobny wiersz)'),
  przyciskKontakt: text('Przycisk „szybki kontakt” — tekst'),
  przyciskWycena: text('Przycisk „wycena” — tekst'),
  zdjecie: imageField({ label: 'Zdjęcie', dir: 'home', depth: DEPTH }),
  zdjecieAlt: text('Zdjęcie — opis dla niewidomych (alt)'),
  podpowiedzLupa: text('Podpowiedź przy zdjęciu (lupa rastra)'),
  plakietkaIso: text('Plakietka ISO — tekst główny'),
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
      ikona: fields.select({ label: 'Ikona', options: [...FEATURE_ICONS], defaultValue: 'tarcza' }),
      kolor: fields.select({ label: 'Kolor akcentu', options: [...FEATURE_COLORS], defaultValue: 'cyan' }),
    }),
    { label: 'Karty', itemLabel: (item) => item.fields.tytul.value, validation: { length: { max: 4 } } },
  ),
});

const filePrep = section('Sekcja „Przygotowanie plików”', {
  leadDesktop: text('Dodatkowe zdanie wstępu (tylko komputer)'),
});

const process = section('Sekcja „Od pliku do paczki”', {
  etapy: fields.array(
    fields.object({
      nazwa: text('Etap'),
      miejsce: text('Stanowisko / maszyny (mała linia nad etapem)'),
      opis: text('Opis', true),
      zdjecie: imageField({ label: 'Zdjęcie', dir: 'home/proces', depth: DEPTH }),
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
  naglowekAkcent: text('Nagłówek — wyróżnione słowo na końcu'),
  punkty: stringList('Punkty', 'Punkt'),
});

const history = section('Sekcja „Historia”', {
  ciekawostka: text('Ciekawostka o czcionce (pod osią)', true),
});

const owner = fields.object(
  {
    imie: text('Imię i nazwisko'),
    opis: text('Stanowisko i opis', true),
    zdjecie: imageField({ label: 'Zdjęcie', dir: 'home', depth: DEPTH }),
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
  oferta: section('Sekcja „Oferta”'),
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
