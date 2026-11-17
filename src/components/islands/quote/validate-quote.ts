// Walidacja formularza wyceny w przeglądarce: pełny schemat zod (ten sam co na serwerze, z zastępczym
// tokenem Turnstile), a błędy dzielone na kroki. Klucze błędów: `spec.<id>` (pole specyfikacji), `spec`
// (cała specyfikacja, tak odpowiada serwer), nazwy pól kontaktu i `plik`.
import type { QuoteState, QuoteStep } from '@/components/islands/quote/quote-state';
import type { Lang } from '@/i18n/routes';
import { checkQuoteFile } from '@/lib/forms/client/file-check';
import { getProduct } from '@/lib/forms/products';
import { quoteSchema } from '@/lib/forms/schemas';

type QuoteData = Pick<QuoteState, 'produkt' | 'spec' | 'values'>;

/** Pola kroku 3 w kolejności z formularza (pierwszy błąd dostaje fokus). */
const CONTACT_ORDER = ['imie', 'firma', 'tel', 'mail', 'termin', 'uwagi', 'plik', 'zgoda'] as const;

/** Pola techniczne: nie pokazujemy ich błędów (honeypot nie może zdradzać się botom). */
const IGNORED = new Set(['turnstile', 'lang', 'website', 'produkt']);

const PLACEHOLDER_CONTACT: QuoteState['values'] = {
  imie: '',
  firma: '',
  tel: '',
  mail: 'walidacja@example.com',
  termin: '',
  uwagi: '',
  zgoda: true,
  website: '',
};

function optional(value: string): string | undefined {
  return value.trim() || undefined;
}

function trimSpec(spec: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(spec).map(([id, value]) => [id, value.trim()]));
}

/** Treść pola `dane` żądania; puste pola opcjonalne nie trafiają do żądania. */
export function buildQuotePayload(
  data: QuoteData,
  extra: { lang: Lang; turnstile: string },
): Record<string, unknown> {
  const { values } = data;
  return {
    produkt: data.produkt,
    spec: trimSpec(data.spec),
    imie: optional(values.imie),
    firma: optional(values.firma),
    tel: optional(values.tel),
    mail: values.mail.trim(),
    termin: optional(values.termin),
    uwagi: optional(values.uwagi),
    zgoda: values.zgoda,
    website: values.website,
    lang: extra.lang,
    turnstile: extra.turnstile,
  };
}

function issueKey(path: readonly PropertyKey[]): string | undefined {
  const [head, field] = path;
  if (head === undefined) return undefined;
  if (head === 'spec' && field !== undefined) return `spec.${String(field)}`;
  return String(head);
}

/** Wszystkie błędy schematu (pierwszy komunikat na pole). */
function schemaErrors(data: QuoteData, lang: Lang): Record<string, string> {
  const result = quoteSchema.safeParse(buildQuotePayload(data, { lang, turnstile: 'client' }));
  if (result.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issueKey(issue.path);
    if (key && !IGNORED.has(key)) errors[key] ??= issue.message;
  }
  return errors;
}

/** Krok, na którym leży pole z danym kluczem błędu. */
function stepOfField(key: string): QuoteStep {
  return key === 'spec' || key.startsWith('spec.') ? 2 : 3;
}

/** Krok, do którego wracamy po błędach z serwera (specyfikacja ma pierwszeństwo). */
export function stepForErrors(errors: Record<string, string>): QuoteStep {
  return Object.keys(errors).some((key) => stepOfField(key) === 2) ? 2 : 3;
}

/** Błędy kroku 2 albo 3 (krok 1 zawsze jest poprawny: jeden z produktów jest zaznaczony). */
export function validateStep(
  input: QuoteData & Pick<QuoteState, 'file'> & { step: QuoteStep },
  lang: Lang,
): Record<string, string> {
  if (input.step !== 2 && input.step !== 3) return {};
  // zod pomija superRefine (specyfikacja), gdy pola obiektu mają błędy, więc krok 2 sprawdzamy
  // z poprawnym zastępczym kontaktem.
  const data = input.step === 2 ? { ...input, values: PLACEHOLDER_CONTACT } : input;
  const all = schemaErrors(data, lang);
  const errors = Object.fromEntries(Object.entries(all).filter(([key]) => stepOfField(key) === input.step));
  const fileError = input.step === 3 && input.file ? checkQuoteFile(input.file) : null;
  if (fileError) errors.plik = fileError;
  return errors;
}

/** Kolejność kluczy błędów jak w formularzu: pola specyfikacji, potem kontakt. */
function fieldOrder(produkt: string): string[] {
  const specKeys = getProduct(produkt)?.fields.map((field) => `spec.${field.id}`) ?? [];
  return ['spec', ...specKeys, ...CONTACT_ORDER];
}

export function firstInvalidKey(errors: Record<string, string>, produkt: string): string | undefined {
  return fieldOrder(produkt).find((key) => Object.hasOwn(errors, key)) ?? Object.keys(errors)[0];
}

/** `id` kontrolki w DOM dla klucza błędu (`spec` = pierwsze pole specyfikacji). */
export function controlId(key: string, produkt: string): string {
  if (key === 'spec') {
    const first = getProduct(produkt)?.fields[0];
    return first ? `q-s-${first.id}` : 'q-mail';
  }
  return key.startsWith('spec.') ? `q-s-${key.slice('spec.'.length)}` : `q-${key}`;
}
