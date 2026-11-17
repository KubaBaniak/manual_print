// Karta zlecenia budowana na żywo (zadanie 3.12): wiersze i ostrzeżenia z makiety wariantu 6.
import type { Lang } from '@/i18n/routes';
import type { FormsDictionary } from '@/i18n/ui/forms-pl';
import { formatSpecRows, getProduct } from '@/lib/forms/products';

type TicketCopy = FormsDictionary['quote']['ticket'];

export interface TicketRow {
  /** `product`, `termin`, `plik` albo id pola specyfikacji (do błysku po zmianie). */
  id: string;
  label: string;
  value: string;
}

export interface TicketInput {
  produkt: string;
  spec: Record<string, string>;
  termin: string;
  fileName: string | undefined;
  lang: Lang;
  copy: TicketCopy;
}

const LOCALES: Record<Lang, string> = { pl: 'pl-PL', en: 'en-GB', de: 'de-DE' };

/** `2026-12-01` → data w formacie języka strony (pl/de: 01.12.2026). Nieczytelna data wraca bez zmian. */
export function formatDeadline(value: string, lang: Lang): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function specRows(input: TicketInput): TicketRow[] {
  const fields = getProduct(input.produkt)?.fields ?? [];
  return fields.flatMap((field) => {
    const [row] = formatSpecRows(input.produkt, { [field.id]: input.spec[field.id] ?? '' }, input.lang);
    return row ? [{ id: field.id, ...row }] : [];
  });
}

export function ticketRows(input: TicketInput): TicketRow[] {
  const { copy, lang } = input;
  const name = getProduct(input.produkt)?.name[lang] ?? input.produkt;
  return [
    { id: 'product', label: copy.product, value: name },
    ...specRows(input),
    {
      id: 'termin',
      label: copy.deadline,
      value: input.termin ? formatDeadline(input.termin, lang) : copy.deadlineTbd,
    },
    { id: 'plik', label: copy.file, value: input.fileName ?? copy.fileNone },
  ];
}

/** Uwagi technologiczne z makiety (tylko broszura): strony nie po 4, oprawa klejona poniżej 100 stron. */
export function ticketWarnings(produkt: string, spec: Record<string, string>, copy: TicketCopy): string[] {
  if (produkt !== 'broszura') return [];
  const pages = Number(spec.strony);
  if (!Number.isInteger(pages) || pages < 1) return [];
  const warnings: string[] = [];
  if (pages % 4 !== 0) warnings.push(copy.warnPages);
  if (spec.oprawa === 'perfect' && pages < 100) warnings.push(copy.warnGlue);
  return warnings;
}
