import { describe, expect, it } from 'vitest';

import { fillMonths, monthsLeft, validityFraction } from '@/lib/iso-validity';

const FROM = Date.UTC(2024, 11, 6);
const TO = Date.UTC(2027, 11, 5);

describe('validityFraction', () => {
  it('is 0 at issue and before', () => {
    expect(validityFraction(FROM, TO, FROM)).toBe(0);
    expect(validityFraction(FROM, TO, FROM - 1e9)).toBe(0);
  });
  it('is 1 after expiry', () => {
    expect(validityFraction(FROM, TO, TO + 1e10)).toBe(1);
  });
  it('is about a third after one of three years', () => {
    expect(validityFraction(FROM, TO, Date.UTC(2025, 11, 6))).toBeCloseTo(0.333, 2);
  });
  it('is 1 for a degenerate range', () => {
    expect(validityFraction(TO, FROM, FROM)).toBe(1);
  });
});

describe('monthsLeft', () => {
  it('counts rounded months', () => {
    expect(monthsLeft(TO, Date.UTC(2026, 11, 5))).toBe(12);
  });
  it('never goes below 0', () => {
    expect(monthsLeft(TO, TO + 1e11)).toBe(0);
  });
});

describe('fillMonths', () => {
  it('fills the placeholder', () => {
    expect(fillMonths('jeszcze {n} mies.', 12)).toBe('jeszcze 12 mies.');
  });
});
