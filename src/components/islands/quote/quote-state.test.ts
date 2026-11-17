import { describe, expect, it } from 'vitest';

import { INITIAL_QUOTE_STATE, quoteReducer, type QuoteState } from '@/components/islands/quote/quote-state';
import { defaultSpec } from '@/lib/forms/products';

function filled(): QuoteState {
  let state = quoteReducer(INITIAL_QUOTE_STATE, { type: 'set', name: 'mail', value: ' anna@example.com ' });
  state = quoteReducer(state, { type: 'set', name: 'imie', value: 'Anna' });
  state = quoteReducer(state, { type: 'set', name: 'uwagi', value: 'Pantone' });
  return quoteReducer(state, { type: 'consent', value: true });
}

describe('quoteReducer', () => {
  it('starts on step 1 with the default product spec', () => {
    expect(INITIAL_QUOTE_STATE.step).toBe(1);
    expect(INITIAL_QUOTE_STATE.spec).toEqual(defaultSpec('broszura'));
  });

  it('switches product with fresh defaults and flashes the product row', () => {
    const state = quoteReducer(INITIAL_QUOTE_STATE, { type: 'product', key: 'cmr' });
    expect(state.produkt).toBe('cmr');
    expect(state.spec).toEqual(defaultSpec('cmr'));
    expect(state.changed?.id).toBe('product');
    expect(quoteReducer(state, { type: 'product', key: 'cmr' })).toBe(state);
  });

  it('moves between steps with direction and clears errors', () => {
    const invalid = quoteReducer(INITIAL_QUOTE_STATE, { type: 'invalid', errors: { mail: 'mail.invalid' } });
    const next = quoteReducer(invalid, { type: 'go', step: 2, focus: true });
    expect(next).toMatchObject({ step: 2, dir: 1, focusStep: true, errors: {} });
    expect(quoteReducer(next, { type: 'go', step: 1, focus: true })).toMatchObject({ step: 1, dir: -1 });
  });

  it('ignores a delayed advance when the step has already changed', () => {
    const atTwo = quoteReducer(INITIAL_QUOTE_STATE, { type: 'go', step: 2, focus: true });
    expect(quoteReducer(atTwo, { type: 'go', step: 2, focus: true, from: 1 })).toBe(atTwo);
  });

  it('keeps the current step when preselecting the already selected product', () => {
    const onStep3 = quoteReducer(INITIAL_QUOTE_STATE, { type: 'go', step: 3, focus: false });
    expect(quoteReducer(onStep3, { type: 'preselect', key: 'broszura' })).toBe(onStep3);
  });

  it('preselects a product from an offer link without moving focus', () => {
    const state = quoteReducer(INITIAL_QUOTE_STATE, { type: 'preselect', key: 'opak' });
    expect(state).toMatchObject({ step: 2, produkt: 'opak', focusStep: false });
  });

  it('clears the spec field error when it changes', () => {
    const invalid = quoteReducer(INITIAL_QUOTE_STATE, {
      type: 'invalid',
      errors: { 'spec.naklad': 'spec.number', spec: 'spec.option' },
    });
    const state = quoteReducer(invalid, { type: 'spec', id: 'naklad', value: '10' });
    expect(state.errors).toEqual({});
    expect(state.changed?.id).toBe('naklad');
  });
});

describe('quoteReducer: sending', () => {
  it('keeps data after a server error and jumps to the failing step', () => {
    const sending = quoteReducer({ ...filled(), step: 3 }, { type: 'sending' });
    const failed = quoteReducer(sending, {
      type: 'failed',
      error: 'validation',
      fields: { spec: 'spec.option' },
      step: 2,
    });
    expect(failed).toMatchObject({ step: 2, sending: false, apiError: 'validation' });
    expect(failed.errors).toEqual({ spec: 'spec.option' });
    expect(failed.values.mail).toBe(' anna@example.com ');
  });

  it('keeps data when sent and resets on a new quote, keeping the person', () => {
    const sent = quoteReducer({ ...filled(), step: 3 }, { type: 'sent' });
    expect(sent).toMatchObject({ step: 4, sentMail: 'anna@example.com', focusStep: true });
    expect(sent.values.uwagi).toBe('Pantone');
    const fresh = quoteReducer(sent, { type: 'reset' });
    expect(fresh).toMatchObject({ step: 1, sentMail: '', fileKey: sent.fileKey + 1 });
    expect(fresh.values).toMatchObject({ imie: 'Anna', mail: ' anna@example.com ', uwagi: '', zgoda: false });
  });

  it('starts a new quote when an offer link is used after sending', () => {
    const sent = quoteReducer({ ...filled(), step: 3 }, { type: 'sent' });
    const state = quoteReducer(sent, { type: 'preselect', key: 'falc' });
    expect(state).toMatchObject({ step: 2, produkt: 'falc', sentMail: '' });
  });

  it('stores the file and its client-side error', () => {
    const file = new File(['x'], 'a.exe');
    const state = quoteReducer(INITIAL_QUOTE_STATE, { type: 'file', file, error: 'file.type' });
    expect(state.errors).toEqual({ plik: 'file.type' });
    expect(quoteReducer(state, { type: 'file', file: null }).errors).toEqual({});
  });
});
