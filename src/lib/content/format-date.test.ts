import { describe, expect, it } from 'vitest';

import { formatDate } from '@/lib/content/format-date';

describe('formatDate', () => {
  const date = new Date('2026-11-17T00:00:00Z');

  it('writes the month in the page language', () => {
    expect(formatDate(date, 'pl')).toContain('listopada');
    expect(formatDate(date, 'en')).toContain('November');
    expect(formatDate(date, 'de')).toContain('November');
  });

  it('does not shift the day with the machine time zone', () => {
    expect(formatDate(new Date('2026-11-17T23:30:00Z'), 'en')).toContain('17');
  });
});
