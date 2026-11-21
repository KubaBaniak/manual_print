// Obsługa „Dalej” / „Wyślij”: walidacja kroku, fokus na pierwszym błędnym polu, Turnstile i wysyłka
// multipart do /api/wycena/ (`dane` = JSON, `plik` = załącznik).
import type { Dispatch, SubmitEvent } from 'react';

import type { QuoteAction, QuoteState } from '@/components/islands/quote/quote-state';
import {
  buildQuotePayload,
  controlId,
  firstInvalidKey,
  stepForErrors,
  validateStep,
} from '@/components/islands/quote/validate-quote';
import type { Lang } from '@/i18n/routes';
import { trackFormSubmit } from '@/lib/analytics/track';
import { submitForm } from '@/lib/forms/client/submit-form';

const ENDPOINT = '/api/wycena/';

interface TokenSource {
  getToken: () => string;
  reset: () => void;
  failed: boolean;
}

interface SubmitOptions {
  state: QuoteState;
  dispatch: Dispatch<QuoteAction>;
  lang: Lang;
  turnstile: TokenSource;
}

export function focusError(errors: Record<string, string>, produkt: string): void {
  const key = firstInvalidKey(errors, produkt);
  if (key) document.getElementById(controlId(key, produkt))?.focus();
}

/** Honeypot jest niekontrolowany: bot wypełnia pole w DOM, więc wartość czytamy z formularza. */
function honeypotValue(form: HTMLFormElement): string {
  const field = form.elements.namedItem('website');
  return field instanceof HTMLInputElement ? field.value : '';
}

function buildBody(options: SubmitOptions, extra: { token: string; website: string }): FormData {
  const { state, lang } = options;
  const data = { ...state, values: { ...state.values, website: extra.website } };
  const body = new FormData();
  body.append('dane', JSON.stringify(buildQuotePayload(data, { lang, turnstile: extra.token })));
  if (state.file) body.append('plik', state.file);
  return body;
}

async function send(options: SubmitOptions, extra: { token: string; website: string }): Promise<void> {
  const { dispatch, turnstile } = options;
  dispatch({ type: 'sending' });
  const result = await submitForm(ENDPOINT, buildBody(options, extra));
  turnstile.reset(); // token działa raz, także po nieudanej próbie
  if (result.ok) {
    dispatch({ type: 'sent' });
    trackFormSubmit('quote');
    return;
  }
  const { fields } = result;
  // Fokus na polu wskazanym przez serwer ustawia efekt po renderze (krok mógł się zmienić).
  dispatch({ type: 'failed', error: result.error, fields, step: fields ? stepForErrors(fields) : undefined });
}

export function submitQuote(event: SubmitEvent<HTMLFormElement>, options: SubmitOptions): void {
  event.preventDefault();
  const { state, dispatch, lang, turnstile } = options;
  if (state.sending || state.step === 4) return;
  const errors = validateStep(state, lang);
  if (Object.keys(errors).length > 0) {
    dispatch({ type: 'invalid', errors });
    focusError(errors, state.produkt);
    return;
  }
  if (state.step < 3) {
    dispatch({ type: 'go', step: state.step === 1 ? 2 : 3, focus: true });
    return;
  }
  const token = turnstile.getToken();
  if (token) void send(options, { token, website: honeypotValue(event.currentTarget) });
  else if (turnstile.failed) {
    turnstile.reset(); // ponowne wyrenderowanie widżetu, inaczej błąd byłby trwały
    dispatch({ type: 'failed', error: 'turnstile' });
  } else dispatch({ type: 'waiting' });
}
