// Długie treści per język: id wpisu = „<lang>/<slug>”.
import type { SchemaContext } from 'astro:content';

import { z } from 'astro/zod';

import { SERVICE_ICONS } from '@/cms/offer-options';

import { optionalText, order, seo, specRows } from './fields';
import { offerCardSchema } from './offer-card';

export function serviceSchema({ image }: SchemaContext) {
  return z.object({
    tytul: z.string(),
    naglowek: optionalText,
    klucz: z.string(),
    ikona: z.enum(SERVICE_ICONS).default('magnifier'),
    lead: optionalText,
    zdjecie: image().nullish(),
    specyfikacja: specRows,
    karta: offerCardSchema,
    faq: z.array(z.object({ pytanie: z.string(), odpowiedz: z.string() })).default([]),
    wyrozniona: z.boolean().default(true),
    kolejnosc: order,
    seo,
  });
}

export function articleSchema({ image }: SchemaContext) {
  return z.object({
    tytul: z.string(),
    klucz: z.string(),
    data: z.coerce.date(),
    lead: optionalText,
    okladka: image().nullish(),
    szkic: z.boolean().default(false),
    seo,
  });
}

const lead = { lead: optionalText };

export const leadPageSchema = z.object({ ...lead, seo });

export const filePrepSchema = z.object({
  ...lead,
  wymagania: z
    .array(z.object({ parametr: z.string(), wartosc: z.string(), wyjasnienie: optionalText }))
    .default([]),
  powodyOdrzucenia: z.array(z.string()).default([]),
  doPobrania: z.array(z.object({ nazwa: z.string(), plik: z.string().nullish() })).default([]),
  seo,
});

export const careersSchema = z.object({ ...lead, brakOfert: optionalText, seo });

export const contactSchema = z.object({ ...lead, klauzulaFormularza: optionalText, seo });

export const privacySchema = z.object({ seo });
