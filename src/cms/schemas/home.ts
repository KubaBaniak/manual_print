// Odczyt (zod) pól strony głównej. Odpowiednik do zapisu: src/cms/keystatic/home.ts.
import type { SchemaContext } from 'astro:content';

import { z } from 'astro/zod';

import { optionalText, seo } from './fields';

const head = { nadtytul: optionalText, naglowek: z.string(), lead: optionalText };

/** Sekcja bez pól dodatkowych (domyślnie pusta, żeby brak wpisu nie psuł budowania). */
const plainSection = z.object(head).default({ nadtytul: '', naglowek: '', lead: '' });

const featureIcon = z.enum(['tarcza', 'kalendarz', 'proces', 'arkusze']);
const processIcon = z.enum(['magnifier', 'rollers', 'guillotine', 'pantone', 'densitometer', 'ink', 'box']);
const featureColor = z.enum(['cyan', 'magenta', 'yellow', 'ink']);

export function homeSchema({ image }: SchemaContext) {
  return z.object({
    hero: z.object({
      ...head,
      naglowekLinia2: optionalText,
      przyciskKontakt: optionalText,
      przyciskWycena: optionalText,
      zdjecie: image().nullish(),
      zdjecieAlt: optionalText,
      zdjeciePodpis: optionalText,
      podpowiedzLupa: optionalText,
      plakietkaIso: optionalText,
    }),
    cechy: z
      .object({
        ...head,
        karty: z
          .array(
            z.object({
              tytul: z.string(),
              opis: optionalText,
              dowod: optionalText,
              ikona: featureIcon.default('tarcza'),
              kolor: featureColor.default('cyan'),
            }),
          )
          .max(4)
          .default([]),
      })
      .default({ nadtytul: '', naglowek: '', lead: '', karty: [] }),
    oferta: z
      .object({
        ...head,
        notki: z.array(z.object({ naglowek: z.string(), tekst: optionalText })).default([]),
      })
      .default({ nadtytul: '', naglowek: '', lead: '', notki: [] }),
    realizacje: plainSection,
    papiery: plainSection,
    pliki: z
      .object({
        ...head,
        leadDesktop: optionalText,
        // Cztery najważniejsze wymagania (skrót); pełna lista i powody odrzucenia są na stronie przygotowania plików.
        wymagania: z
          .array(z.object({ wartosc: z.string(), opis: optionalText }))
          .max(4)
          .default([]),
      })
      .default({ nadtytul: '', naglowek: '', lead: '', leadDesktop: '', wymagania: [] }),
    proces: z
      .object({
        ...head,
        etapy: z
          .array(
            z.object({
              nazwa: z.string(),
              ikona: processIcon.default('magnifier'),
              miejsce: optionalText,
              opis: optionalText,
              zdjecie: image().nullish(),
              zdjecieAlt: optionalText,
            }),
          )
          .default([]),
      })
      .default({ nadtytul: '', naglowek: '', lead: '', etapy: [] }),
    film: z
      .object({ ...head, tytul: optionalText, youtubeId: optionalText, linkTekst: optionalText })
      .default({ nadtytul: '', naglowek: '', lead: '', tytul: '', youtubeId: '', linkTekst: '' }),
    iso: z
      .object({ ...head, naglowekAkcent: optionalText, punkty: z.array(z.string()).default([]) })
      .default({ nadtytul: '', naglowek: '', lead: '', naglowekAkcent: '', punkty: [] }),
    historia: z
      .object({ ...head, ciekawostka: optionalText })
      .default({ nadtytul: '', naglowek: '', lead: '', ciekawostka: '' }),
    wlasciciel: z
      .object({
        imie: optionalText,
        opis: optionalText,
        zdjecie: image().nullish(),
        zdjecieAlt: optionalText,
      })
      .default({ imie: '', opis: '', zdjecieAlt: '' }),
    kariera: z
      .object({ ...head, przyciskPracuj: optionalText, linkKariera: optionalText })
      .default({ nadtytul: '', naglowek: '', lead: '', przyciskPracuj: '', linkKariera: '' }),
    wycena: z
      .object({ ...head, bezSpecyfikacji: optionalText })
      .default({ nadtytul: '', naglowek: '', lead: '', bezSpecyfikacji: '' }),
    seo,
  });
}
