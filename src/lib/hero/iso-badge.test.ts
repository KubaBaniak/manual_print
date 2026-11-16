import { describe, expect, it } from 'vitest';

import { formatCertDate, isExpired } from '@/lib/hero/iso-badge';

describe('isExpired', () => {
  const validUntil = new Date('2027-12-05');
  it('is valid through the whole last day', () => {
    expect(isExpired(validUntil, Date.parse('2027-12-05T23:00:00Z'))).toBe(false);
  });
  it('expires after the last day', () => {
    expect(isExpired(validUntil, Date.parse('2027-12-06T00:00:00Z'))).toBe(true);
  });
  it('accepts an ISO string', () => {
    expect(isExpired('2020-01-01', Date.parse('2026-01-01'))).toBe(true);
  });
});

describe('formatCertDate', () => {
  const date = new Date('2027-12-05');
  it('formats per language', () => {
    expect(formatCertDate(date, 'pl')).toBe('05.12.2027');
    expect(formatCertDate(date, 'de')).toBe('05.12.2027');
    expect(formatCertDate(date, 'en')).toBe('5 December 2027');
  });
});
