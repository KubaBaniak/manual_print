// Schematy walidacji formularzy (zod), wspólne dla przeglądarki i serwera.
// Komunikaty błędów to KLUCZE tłumaczeń (np. 'mail.invalid'), nie gotowe zdania.
import { z, type RefinementCtx } from 'zod';

import { LANGS } from '@/i18n/routes';
import { getProduct, PRODUCT_KEYS, type SpecField } from '@/lib/forms/products';

const lang = z.enum(LANGS, { message: 'required' });
const turnstile = z
  .string({ message: 'required' })
  .min(1, { message: 'required' })
  .max(4096, { message: 'too_long' });
const consent = z.literal(true, { message: 'consent.required' });
const website = z.string({ message: 'spam' }).max(0, { message: 'spam' }).optional().default('');
const mail = z.email({ message: 'mail.invalid' }).max(254, { message: 'too_long' });
const tel = z.string({ message: 'required' }).max(30, { message: 'too_long' }).optional();
const firma = z.string({ message: 'required' }).max(120, { message: 'too_long' }).optional();
const imie = z.string({ message: 'required' }).max(120, { message: 'too_long' }).optional();

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Dzisiejsza data w czasie lokalnym jako YYYY-MM-DD (porównanie leksykalne działa). */
function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

const termin = z
  .string({ message: 'termin.invalid' })
  .superRefine((value, ctx) => {
    if (value === '') return;
    if (!isIsoDate(value)) {
      ctx.addIssue({ code: 'custom', message: 'termin.invalid' });
      return;
    }
    if (value < todayIso()) ctx.addIssue({ code: 'custom', message: 'termin.past' });
  })
  .optional();

function checkSpecField(field: SpecField, value: string): string | null {
  if (field.kind === 'select') {
    return field.options?.some((item) => item.value === value) ? null : 'spec.option';
  }
  if (field.kind === 'number') return /^[1-9]\d*$/.test(value) ? null : 'spec.number';
  return value.length <= 200 ? null : 'spec.too_long';
}

function addSpecIssues(spec: Record<string, string>, productKey: string, ctx: RefinementCtx): void {
  const product = getProduct(productKey);
  if (!product) {
    ctx.addIssue({ code: 'custom', message: 'spec.invalid', path: ['spec'] });
    return;
  }
  const fields = new Map(product.fields.map((field) => [field.id, field]));
  for (const [id, value] of Object.entries(spec)) {
    const field = fields.get(id);
    if (!field) {
      ctx.addIssue({ code: 'custom', message: 'spec.unknown', path: ['spec', id] });
      continue;
    }
    const error = checkSpecField(field, value);
    if (error) ctx.addIssue({ code: 'custom', message: error, path: ['spec', id] });
  }
}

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

export const quoteSchema = z
  .object({
    produkt: z.enum(PRODUCT_KEYS, { message: 'required' }),
    spec: z.record(z.string(), z.string({ message: 'spec.invalid' }), { message: 'required' }),
    imie,
    firma,
    tel,
    mail,
    termin,
    uwagi: z.string({ message: 'required' }).max(3000, { message: 'too_long' }).optional(),
    zgoda: consent,
    turnstile,
    lang,
    website,
  })
  .superRefine((data, ctx) => addSpecIssues(data.spec, data.produkt, ctx));

export type ContactInput = z.infer<typeof contactSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
