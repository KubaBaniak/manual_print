// Wysyłka formularza szybkiego kontaktu: walidacja (schemat zod), token Turnstile, POST do /api/kontakt/.
import { useCallback, useReducer, type SubmitEvent } from 'react';

import {
  contactReducer,
  INITIAL_CONTACT_STATE,
  type ContactState,
} from '@/components/islands/quick-contact/contact-form-state';
import type { Lang } from '@/i18n/routes';
import { trackFormSubmit } from '@/lib/analytics/track';
import { submitForm } from '@/lib/forms/client/submit-form';
import {
  buildContactPayload,
  firstInvalidField,
  validateContact,
  type ContactValues,
} from '@/lib/forms/client/validate-contact';

const ENDPOINT = '/api/kontakt/';

interface TokenSource {
  getToken: () => string;
  reset: () => void;
  failed: boolean;
}

export interface ContactForm extends ContactState {
  setValue: (name: keyof ContactValues, value: string | boolean) => void;
  submit: (event: SubmitEvent<HTMLFormElement>) => void;
  /** Wywołaj przy każdym otwarciu okna. */
  prepare: () => void;
}

function focusField(form: HTMLFormElement, name: string | undefined): void {
  const control = name ? form.elements.namedItem(name) : null;
  if (control instanceof HTMLElement) control.focus();
}

export function useContactForm(lang: Lang, turnstile: TokenSource): ContactForm {
  const [state, dispatch] = useReducer(contactReducer, INITIAL_CONTACT_STATE);
  const setValue = useCallback<ContactForm['setValue']>(
    (name, value) => dispatch({ type: 'set', name, value }),
    [],
  );
  const prepare = useCallback(() => dispatch({ type: 'open' }), []);

  async function send(token: string): Promise<void> {
    dispatch({ type: 'sending' });
    const result = await submitForm(ENDPOINT, buildContactPayload(state.values, { lang, turnstile: token }));
    turnstile.reset(); // token działa raz, także po nieudanej próbie
    if (result.ok) {
      dispatch({ type: 'sent' });
      trackFormSubmit('quick_contact');
    } else dispatch({ type: 'failed', error: result.error, fields: result.fields });
  }

  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (state.status === 'sending') return;
    const errors = validateContact(state.values, lang);
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'invalid', errors });
      focusField(event.currentTarget, firstInvalidField(errors));
      return;
    }
    const token = turnstile.getToken();
    if (token) void send(token);
    else if (turnstile.failed) {
      turnstile.reset(); // ponowne wyrenderowanie widżetu, inaczej błąd byłby trwały
      dispatch({ type: 'failed', error: 'turnstile' });
    } else dispatch({ type: 'waiting' });
  }

  return { ...state, setValue, submit, prepare };
}
