import { describe, expect, it } from 'vitest';

import {
  contactReducer,
  INITIAL_CONTACT_STATE,
  type ContactState,
} from '@/components/islands/quick-contact/contact-form-state';

function filled(): ContactState {
  let state = contactReducer(INITIAL_CONTACT_STATE, { type: 'set', name: 'mail', value: ' a@b.pl ' });
  state = contactReducer(state, { type: 'set', name: 'wiadomosc', value: 'Hej' });
  return state;
}

describe('contactReducer', () => {
  it('edycja pola czyści błąd tego pola', () => {
    const state = contactReducer(
      { ...filled(), errors: { mail: 'mail.invalid', zgoda: 'consent.required' } },
      { type: 'set', name: 'mail', value: 'x' },
    );
    expect(state.errors).toEqual({ zgoda: 'consent.required' });
  });

  it('sukces czyści formularz i zapamiętuje adres, ponowne otwarcie wraca do pustego stanu', () => {
    const sent = contactReducer(filled(), { type: 'sent' });
    expect(sent).toMatchObject({ status: 'sent', sentMail: 'a@b.pl', values: { mail: '', wiadomosc: '' } });
    expect(contactReducer(sent, { type: 'open' })).toEqual(INITIAL_CONTACT_STATE);
  });

  it('błąd wysyłki zachowuje dane i pozwala ponowić; otwarcie czyści tylko komunikaty', () => {
    const failed = contactReducer(contactReducer(filled(), { type: 'sending' }), {
      type: 'failed',
      error: 'mail',
    });
    expect(failed).toMatchObject({ status: 'idle', apiError: 'mail', values: { wiadomosc: 'Hej' } });
    const reopened = contactReducer(failed, { type: 'open' });
    expect(reopened.apiError).toBeUndefined();
    expect(reopened.values.wiadomosc).toBe('Hej');
  });

  it('pola z odpowiedzi serwera trafiają do errors', () => {
    const state = contactReducer(filled(), {
      type: 'failed',
      error: 'validation',
      fields: { mail: 'mail.invalid' },
    });
    expect(state.errors).toEqual({ mail: 'mail.invalid' });
  });
});
