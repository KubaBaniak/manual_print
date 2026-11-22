import { describe, expect, it } from 'vitest';

import { INITIAL_QUOTE_STATE, type QuoteState } from '@/components/islands/quote/quote-state';
import {
  buildQuotePayload,
  controlId,
  firstInvalidKey,
  stepForErrors,
  validateStep,
} from '@/components/islands/quote/validate-quote';

function withStep(step: QuoteState['step'], patch: Partial<QuoteState> = {}): QuoteState {
  return { ...INITIAL_QUOTE_STATE, step, ...patch };
}

describe('validateStep', () => {
  it('accepts the default spec on step 2', () => {
    expect(validateStep(withStep(2), 'pl')).toEqual({});
  });

  it('reports spec fields by id on step 2 only', () => {
    const state = withStep(2, { spec: { ...INITIAL_QUOTE_STATE.spec, naklad: '0', oprawa: 'x' } });
    expect(validateStep(state, 'pl')).toEqual({ 'spec.naklad': 'spec.number', 'spec.oprawa': 'spec.option' });
  });

  it('requires e-mail on step 3', () => {
    expect(validateStep(withStep(3), 'pl')).toEqual({ mail: 'mail.invalid' });
  });

  it('does not require consent on step 3', () => {
    const values = { ...INITIAL_QUOTE_STATE.values, mail: 'a@example.com' };
    expect(validateStep(withStep(3, { values }), 'pl')).toEqual({});
  });

  it('checks the attached file on step 3', () => {
    const values = { ...INITIAL_QUOTE_STATE.values, mail: 'a@example.com' };
    const file = new File(['x'], 'wirus.exe');
    expect(validateStep(withStep(3, { values, file }), 'pl')).toEqual({ plik: 'file.type' });
    expect(validateStep(withStep(3, { values }), 'pl')).toEqual({});
  });

  it('never reports the honeypot', () => {
    const values = { ...INITIAL_QUOTE_STATE.values, mail: 'a@example.com', website: 'bot' };
    expect(validateStep(withStep(3, { values }), 'pl')).toEqual({});
  });
});

describe('buildQuotePayload', () => {
  it('trims values and drops empty optional fields', () => {
    const values = { ...INITIAL_QUOTE_STATE.values, mail: ' a@example.com ', imie: '  ', termin: '' };
    const payload = buildQuotePayload(
      { ...INITIAL_QUOTE_STATE, values, spec: { naklad: ' 100 ' } },
      { lang: 'de', turnstile: 'tok' },
    );
    expect(payload).toMatchObject({
      mail: 'a@example.com',
      spec: { naklad: '100' },
      lang: 'de',
      turnstile: 'tok',
    });
    expect(payload.imie).toBeUndefined();
    expect(payload.termin).toBeUndefined();
  });
});

describe('error routing', () => {
  it('sends spec errors to step 2, others to step 3', () => {
    expect(stepForErrors({ spec: 'spec.option', mail: 'mail.invalid' })).toBe(2);
    expect(stepForErrors({ plik: 'file.type' })).toBe(3);
  });

  it('finds the first invalid field in form order', () => {
    expect(firstInvalidKey({ mail: 'y', uwagi: 'x' }, 'broszura')).toBe('mail');
    expect(firstInvalidKey({ 'spec.oprawa': 'x', 'spec.naklad': 'y' }, 'broszura')).toBe('spec.naklad');
  });

  it('maps error keys to control ids', () => {
    expect(controlId('spec.naklad', 'broszura')).toBe('q-s-naklad');
    expect(controlId('spec', 'cmr')).toBe('q-s-wariant');
    expect(controlId('mail', 'cmr')).toBe('q-mail');
  });
});
