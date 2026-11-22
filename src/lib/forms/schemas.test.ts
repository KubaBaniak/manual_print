import { describe, expect, it } from 'vitest';

import { defaultSpec } from '@/lib/forms/products';
import { type ContactInput, contactSchema, type QuoteInput, quoteSchema } from '@/lib/forms/schemas';

interface Failure {
  message: string;
  path: PropertyKey[];
}

function failures(result: { success: boolean; error?: { issues: Failure[] } }): Failure[] {
  if (result.success) return [];
  return result.error?.issues ?? [];
}

function messages(result: { success: boolean; error?: { issues: Failure[] } }): string[] {
  return failures(result).map((failure) => failure.message);
}

const contact: ContactInput = {
  wiadomosc: 'Proszę o wycenę 5000 instrukcji A5.',
  mail: 'anna@example.com',
  turnstile: 'token',
  lang: 'pl',
  website: '',
};

const quote: QuoteInput = {
  produkt: 'broszura',
  spec: defaultSpec('broszura'),
  mail: 'anna@example.com',
  turnstile: 'token',
  lang: 'pl',
  website: '',
};

describe('contactSchema', () => {
  it('accepts a full and a minimal message', () => {
    expect(contactSchema.safeParse(contact).success).toBe(true);
    const minimal = { wiadomosc: 'Dzień dobry', mail: 'a@b.pl', turnstile: 't', lang: 'en' };
    expect(contactSchema.safeParse(minimal).success).toBe(true);
  });

  it('accepts a request without the consent field and ignores a legacy one', () => {
    expect(contactSchema.safeParse(contact).success).toBe(true);
    expect(contactSchema.safeParse({ ...contact, zgoda: false }).success).toBe(true);
    expect(contactSchema.safeParse({ ...contact, zgoda: true }).success).toBe(true);
  });

  it('rejects a bad e-mail', () => {
    expect(messages(contactSchema.safeParse({ ...contact, mail: 'anna' }))).toContain('mail.invalid');
  });

  it('requires a message and a turnstile token', () => {
    expect(messages(contactSchema.safeParse({ ...contact, wiadomosc: '' }))).toContain('required');
    expect(messages(contactSchema.safeParse({ ...contact, turnstile: '' }))).toContain('required');
  });

  it('rejects an over-long message, phone and company name', () => {
    const long = { ...contact, wiadomosc: 'x'.repeat(5001), tel: '1'.repeat(31), firma: 'f'.repeat(121) };
    expect(messages(contactSchema.safeParse(long))).toEqual(['too_long', 'too_long', 'too_long']);
  });

  it('rejects a filled honeypot and an unknown language', () => {
    expect(messages(contactSchema.safeParse({ ...contact, website: 'http://spam.example' }))).toContain(
      'spam',
    );
    expect(messages(contactSchema.safeParse({ ...contact, lang: 'fr' }))).toContain('required');
  });
});

describe('quoteSchema', () => {
  it('accepts the default specification and a partial specification', () => {
    expect(quoteSchema.safeParse(quote).success).toBe(true);
    expect(quoteSchema.safeParse({ ...quote, produkt: 'cmr', spec: { naklad: '10' } }).success).toBe(true);
  });

  it('rejects an unknown product', () => {
    expect(messages(quoteSchema.safeParse({ ...quote, produkt: 'plakat' }))).toContain('required');
  });

  it('rejects non-string specification values', () => {
    expect(messages(quoteSchema.safeParse({ ...quote, spec: { naklad: 5 } }))).toContain('spec.invalid');
  });

  it('rejects unknown specification fields', () => {
    const spec = { ...defaultSpec('broszura'), extra: 'x' };
    const result = quoteSchema.safeParse({ ...quote, spec });
    expect(failures(result).map((failure) => [failure.message, failure.path])).toContainEqual([
      'spec.unknown',
      ['spec', 'extra'],
    ]);
  });

  it('rejects select values outside the product options', () => {
    expect(messages(quoteSchema.safeParse({ ...quote, spec: { format: 'a9' } }))).toContain('spec.option');
  });

  it('rejects non-positive, fractional and non-numeric print runs', () => {
    for (const naklad of ['0', '-5', '2.5', 'dużo']) {
      expect(messages(quoteSchema.safeParse({ ...quote, spec: { naklad } }))).toContain('spec.number');
    }
  });

  it('limits text fields to 200 characters', () => {
    const accepted = { ...quote, produkt: 'inne', spec: { co: 'x'.repeat(200) } };
    expect(quoteSchema.safeParse(accepted).success).toBe(true);
    const rejected = { ...quote, produkt: 'inne', spec: { co: 'x'.repeat(201) } };
    expect(messages(quoteSchema.safeParse(rejected))).toContain('spec.too_long');
  });

  it('accepts a future term and rejects invalid or past dates', () => {
    expect(quoteSchema.safeParse({ ...quote, termin: '2999-01-01' }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...quote, termin: '' }).success).toBe(true);
    expect(messages(quoteSchema.safeParse({ ...quote, termin: '17.11.2026' }))).toContain('termin.invalid');
    expect(messages(quoteSchema.safeParse({ ...quote, termin: '2026-02-31' }))).toContain('termin.invalid');
    expect(messages(quoteSchema.safeParse({ ...quote, termin: '2000-01-01' }))).toContain('termin.past');
  });

  it('accepts a request without the consent field and ignores a legacy one', () => {
    expect(quoteSchema.safeParse(quote).success).toBe(true);
    expect(quoteSchema.safeParse({ ...quote, zgoda: false }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...quote, zgoda: true }).success).toBe(true);
  });

  it('requires a valid e-mail and limits notes', () => {
    expect(messages(quoteSchema.safeParse({ ...quote, mail: 'brak' }))).toContain('mail.invalid');
    expect(messages(quoteSchema.safeParse({ ...quote, uwagi: 'x'.repeat(3001) }))).toContain('too_long');
  });
});

describe('length limits', () => {
  it('limits e-mail, turnstile token and first name', () => {
    const longMail = `${'a'.repeat(250)}@x.pl`;
    expect(messages(contactSchema.safeParse({ ...contact, mail: longMail }))).toContain('too_long');
    expect(messages(contactSchema.safeParse({ ...contact, turnstile: 't'.repeat(4097) }))).toContain(
      'too_long',
    );
    expect(messages(quoteSchema.safeParse({ ...quote, imie: 'i'.repeat(121) }))).toContain('too_long');
  });
});
