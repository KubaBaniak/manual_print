// Walidacja szybkiego kontaktu w przeglądarce: ten sam schemat zod co na serwerze (bez tokenu Turnstile,
// który pojawia się dopiero po weryfikacji widżetu).
import type { ZodError } from 'zod';

import type { Lang } from '@/i18n/routes';
import { contactSchema } from '@/lib/forms/contact-schema';

export interface ContactValues {
  wiadomosc: string;
  mail: string;
  tel: string;
  firma: string;
  zgoda: boolean;
  /** Honeypot: człowiek nigdy go nie widzi ani nie wypełnia. */
  website: string;
}

export const EMPTY_CONTACT: ContactValues = {
  wiadomosc: '',
  mail: '',
  tel: '',
  firma: '',
  zgoda: false,
  website: '',
};

/** Kolejność pól w formularzu: pierwszy błąd dostaje fokus. */
const CONTACT_FIELD_ORDER = ['wiadomosc', 'mail', 'tel', 'firma', 'zgoda'] as const;

const clientSchema = contactSchema.omit({ turnstile: true });

/** Pierwszy komunikat (klucz) dla każdego pola; klucz pola to ostatni element ścieżki zod. */
function issuesToFields(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const name = issue.path.at(-1);
    if (name === undefined) continue;
    fields[String(name)] ??= issue.message;
  }
  return fields;
}

function optional(value: string): string | undefined {
  return value.trim() || undefined;
}

/** Wartości po przycięciu spacji; puste pola opcjonalne nie trafiają do żądania. */
export function buildContactPayload(
  values: ContactValues,
  extra: { lang: Lang; turnstile: string },
): Record<string, unknown> {
  return {
    wiadomosc: values.wiadomosc.trim(),
    mail: values.mail.trim(),
    tel: optional(values.tel),
    firma: optional(values.firma),
    zgoda: values.zgoda,
    website: values.website,
    lang: extra.lang,
    turnstile: extra.turnstile,
  };
}

/** Puste `{}` oznacza poprawne dane. */
export function validateContact(values: ContactValues, lang: Lang): Record<string, string> {
  const payload = buildContactPayload(values, { lang, turnstile: '' });
  const result = clientSchema.safeParse(payload);
  return result.success ? {} : issuesToFields(result.error);
}

/** Pierwsze pole z błędem wg kolejności w formularzu (do ustawienia fokusu). */
export function firstInvalidField(errors: Record<string, string>): string | undefined {
  return CONTACT_FIELD_ORDER.find((name) => Object.hasOwn(errors, name));
}
