// Dane wspólne dla wszystkich języków (teksty jako { pl, en, de }).
import type { SchemaContext } from 'astro:content';

import { z } from 'astro/zod';

import { localizedText, optionalText, order, specRows } from './fields';

export function paperSchema({ image }: SchemaContext) {
  return z.object({
    nazwa: z.string(),
    nazwaL10n: localizedText,
    nazwaKrotka: localizedText,
    rodzaj: z.string(),
    rodzajOpis: localizedText,
    etykieta: localizedText,
    zakresGramatur: z.object({ od: z.number(), do: z.number() }).nullish(),
    gramatury: z.array(z.number()).default([]),
    gramaturyOpis: localizedText,
    chlonnosc: z.enum(['niska', 'srednia', 'wysoka']),
    zdjecieMakro: image().nullish(),
    opis: localizedText,
    zastosowania: localizedText,
    kolejnosc: order,
  });
}

export function machineSchema({ image }: SchemaContext) {
  return z.object({
    nazwa: z.string(),
    producent: optionalText,
    typ: z.string(),
    parametry: specRows,
    opis: localizedText,
    zdjecie: image().nullish(),
    kolejnosc: order,
  });
}

export function historySchema({ image }: SchemaContext) {
  return z.object({
    nazwa: z.string(),
    rok: z.number(),
    tytul: localizedText,
    opis: localizedText,
    zdjecie: image().nullish(),
  });
}

export function portfolioSchema({ image }: SchemaContext) {
  return z.object({
    nazwa: z.string(),
    tytul: localizedText,
    opis: localizedText,
    podpis: localizedText,
    kategoria: z.enum(['instrukcje', 'cmr', 'opakowania', 'inne']),
    rok: z.number().nullish(),
    specyfikacja: specRows,
    zdjecia: z.array(z.object({ zdjecie: image(), alt: localizedText })).min(1),
    wyroznione: z.boolean().default(false),
    kolejnosc: order,
  });
}
