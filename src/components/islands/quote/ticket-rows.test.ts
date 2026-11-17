import { describe, expect, it } from 'vitest';

import { formatDeadline, ticketRows, ticketWarnings } from '@/components/islands/quote/ticket-rows';
import { formsPl } from '@/i18n/ui/forms-pl';
import { defaultSpec } from '@/lib/forms/products';

const copy = formsPl.quote.ticket;

describe('ticketRows', () => {
  it('lists product, spec, deadline and file in order', () => {
    const rows = ticketRows({
      produkt: 'cmr',
      spec: defaultSpec('cmr'),
      termin: '',
      fileName: undefined,
      lang: 'pl',
      copy,
    });
    expect(rows[0]).toEqual({ id: 'product', label: 'Produkt', value: 'Druki CMR' });
    expect(rows.find((row) => row.id === 'naklad')?.value).toBe('50 bloczków');
    expect(rows.at(-2)).toEqual({ id: 'termin', label: 'Termin', value: 'do ustalenia' });
    expect(rows.at(-1)).toEqual({ id: 'plik', label: 'Plik', value: 'brak' });
  });

  it('shows the file name and formatted deadline', () => {
    const rows = ticketRows({
      produkt: 'broszura',
      spec: defaultSpec('broszura'),
      termin: '2026-12-01',
      fileName: 'druk.pdf',
      lang: 'pl',
      copy,
    });
    expect(rows.at(-2)?.value).toBe('01.12.2026');
    expect(rows.at(-1)?.value).toBe('druk.pdf');
  });
});

describe('formatDeadline', () => {
  it('formats per language and leaves bad input alone', () => {
    expect(formatDeadline('2026-12-01', 'de')).toBe('01.12.2026');
    expect(formatDeadline('2026-12-01', 'en')).toBe('01/12/2026');
    expect(formatDeadline('jutro', 'pl')).toBe('jutro');
  });
});

describe('ticketWarnings', () => {
  const spec = defaultSpec('broszura');

  it('warns when booklet pages are not a multiple of 4', () => {
    expect(ticketWarnings('broszura', { ...spec, strony: '50' }, copy)).toEqual([copy.warnPages]);
    expect(ticketWarnings('broszura', spec, copy)).toEqual([]);
  });

  it('warns about perfect binding under 100 pages', () => {
    expect(ticketWarnings('broszura', { ...spec, oprawa: 'perfect', strony: '48' }, copy)).toEqual([
      copy.warnGlue,
    ]);
    expect(ticketWarnings('broszura', { ...spec, oprawa: 'perfect', strony: '120' }, copy)).toEqual([]);
  });

  it('ignores other products and invalid page counts', () => {
    expect(ticketWarnings('falc', { strony: '3' }, copy)).toEqual([]);
    expect(ticketWarnings('broszura', { ...spec, strony: '' }, copy)).toEqual([]);
  });
});
