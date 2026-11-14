// Wspólne fragmenty schematów odczytu (zod) dla treści zapisywanej przez Keystatic.
import { z } from 'astro/zod';

export const optionalText = z.string().optional().default('');

export const localizedText = z
  .object({ pl: z.string().default(''), en: optionalText, de: optionalText })
  .default({ pl: '', en: '', de: '' });

export type LocalizedText = z.infer<typeof localizedText>;

export const seo = z
  .object({
    title: optionalText,
    description: optionalText,
    ogImage: z.string().nullish(),
    noindex: z.boolean().default(false),
  })
  .default({ title: '', description: '', noindex: false });

export const specRows = z.array(z.object({ parametr: z.string(), wartosc: z.string() })).default([]);

export const order = z.number().default(100);

export const address = z.object({ ulica: z.string(), kodMiasto: z.string() });
