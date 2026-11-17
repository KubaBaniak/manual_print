// Schemat walidacji formularza kontaktowego (zod), wspólny dla przeglądarki i serwera. Osobny moduł, żeby wyspa
// szybkiego kontaktu nie ciągnęła danych produktów z `schemas.ts`. Komunikaty to KLUCZE tłumaczeń.
import { z } from 'zod';

import { LANGS } from '@/i18n/routes';

export const lang = z.enum(LANGS, { message: 'required' });
export const turnstile = z
  .string({ message: 'required' })
  .min(1, { message: 'required' })
  .max(4096, { message: 'too_long' });
export const consent = z.literal(true, { message: 'consent.required' });
export const website = z.string({ message: 'spam' }).max(0, { message: 'spam' }).optional().default('');
export const mail = z.email({ message: 'mail.invalid' }).max(254, { message: 'too_long' });
export const tel = z.string({ message: 'required' }).max(30, { message: 'too_long' }).optional();
export const firma = z.string({ message: 'required' }).max(120, { message: 'too_long' }).optional();
export const imie = z.string({ message: 'required' }).max(120, { message: 'too_long' }).optional();

export const contactSchema = z.object({
  wiadomosc: z.string({ message: 'required' }).min(1, { message: 'required' }).max(5000, {
    message: 'too_long',
  }),
  mail,
  tel,
  firma,
  zgoda: consent,
  turnstile,
  lang,
  website,
});

export type ContactInput = z.infer<typeof contactSchema>;
