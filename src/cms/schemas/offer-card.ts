// Odczyt (zod) karty usługi w sekcji „Oferta” na stronie głównej. Zapis: src/cms/keystatic/offer-card.ts.
import { z } from 'astro/zod';

import { BINDING_TYPES, COPY_COLORS } from '@/cms/offer-options';

import { optionalText, specRows } from './fields';

export const offerCardSchema = z
  .object({
    /** Plakietka „Produkt flagowy”; niepusta = karta szeroka (układ flagowy). */
    znacznik: optionalText,
    /** Mała etykieta nad nagłówkiem (karty boczne). */
    etykieta: optionalText,
    opis: optionalText,
    /** Przyciski „Wycena …”; `produkt` to klucz produktu w formularzu wyceny. */
    przyciski: z.array(z.object({ produkt: z.string(), tekst: z.string() })).default([]),
    specyfikacje: z.array(z.object({ tytul: optionalText, wiersze: specRows })).default([]),
    oprawy: z
      .array(z.object({ typ: z.enum(BINDING_TYPES), nazwa: z.string(), opis: optionalText }))
      .default([]),
    kopie: z.array(z.enum(COPY_COLORS)).default([]),
    uszlachetnienia: z.array(z.string()).default([]),
  })
  .default({
    znacznik: '',
    etykieta: '',
    opis: '',
    przyciski: [],
    specyfikacje: [],
    oprawy: [],
    kopie: [],
    uszlachetnienia: [],
  });
