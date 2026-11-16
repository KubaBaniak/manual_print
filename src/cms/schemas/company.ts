// Dane firmy, certyfikaty, oferty pracy.
import { z } from 'astro/zod';

import { address, localizedText, optionalText } from './fields';

export const certificateSchema = z.object({
  nazwa: z.string(),
  numer: optionalText,
  jednostka: optionalText,
  jednostkaSkrot: optionalText,
  akredytacja: optionalText,
  zakres: localizedText,
  waznyOd: z.coerce.date().nullish(),
  waznyDo: z.coerce.date().nullish(),
  plikPl: z.string().nullish(),
  plikEn: z.string().nullish(),
  plikDe: z.string().nullish(),
});

export const jobOfferSchema = z.object({
  stanowisko: z.string(),
  aktywna: z.boolean().default(true),
  dataPublikacji: z.coerce.date(),
  miejsce: z.string().default('Jarocin'),
  wymiar: z.enum(['pelny', 'czesc', 'zmianowa']).default('pelny'),
  obowiazki: z.array(z.string()).default([]),
  wymagania: z.array(z.string()).default([]),
  oferujemy: z.array(z.string()).default([]),
  linkPracuj: z.string().nullish(),
});

export const companySchema = z.object({
  nazwaKrotka: z.string(),
  nazwaPelna: z.string(),
  drukarnia: address,
  siedziba: address,
  sad: optionalText,
  krs: optionalText,
  nip: optionalText,
  regon: optionalText,
  kapital: optionalText,
  email: z.string(),
  telefony: z.array(z.object({ opis: localizedText, numer: z.string() })).default([]),
  godziny: localizedText,
  mapaUrl: z.string().nullish(),
  facebook: z.string().nullish(),
  youtube: z.string().nullish(),
  kontoBankowe: optionalText,
});
