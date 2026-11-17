// Teksty błędów formularzy: klucze zod (np. `mail.invalid`) i kody API zamieniane na napisy z i18n.
import type { FormsDictionary } from '@/i18n/ui/forms-pl';
import type { SubmitErrorKey } from '@/lib/forms/client/submit-form';

type Messages = Readonly<Record<string, string>>;

function lookup(messages: Messages, field: string, key: string): string | undefined {
  return messages[`${field}.${key}`] ?? messages[key];
}

export interface ErrorQuery {
  /** `forms.errors` (wspólne). */
  common: Messages;
  /** `forms.quick.errors` albo `forms.quote.errors` (mają pierwszeństwo). */
  specific: Messages;
  /** Nazwa pola (ostatni element ścieżki zod), np. `mail`, `wiadomosc`, `naklad`. */
  field: string;
  /** Komunikat zod = klucz tłumaczenia. */
  key: string;
}

/** Najpierw wpis formularza (`pole.klucz`, potem `klucz`), potem wspólny; nieznany klucz wraca bez zmian. */
export function errorMessage({ common, specific, field, key }: ErrorQuery): string {
  return lookup(specific, field, key) ?? lookup(common, field, key) ?? key;
}

export function apiErrorMessage(api: FormsDictionary['api'], key: SubmitErrorKey): string {
  return api[key];
}

export interface FieldErrorQuery {
  errors: Readonly<Record<string, string>>;
  /** Klucz w `errors` (np. `mail`, `spec.naklad`). */
  name: string;
  common: Messages;
  specific: Messages;
}

/** Komunikat do wyświetlenia pod polem albo `undefined`, gdy pole jest poprawne. */
export function fieldError({ errors, name, common, specific }: FieldErrorQuery): string | undefined {
  const key = errors[name];
  if (key === undefined) return undefined;
  // `spec.naklad` → pole `naklad` (wpis `naklad.spec.number` ma pierwszeństwo).
  const field = name.startsWith('spec.') ? name.slice('spec.'.length) : name;
  return errorMessage({ common, specific, field, key });
}
