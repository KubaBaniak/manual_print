// Tekst linii statusu (aria-live) formularza wyceny: pierwszy błąd pola, błąd API, oczekiwanie na
// Turnstile albo podpowiedź danego kroku.
import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import type { QuoteState } from '@/components/islands/quote/quote-state';
import { firstInvalidKey } from '@/components/islands/quote/validate-quote';
import { apiErrorMessage, errorMessage } from '@/lib/forms/client/messages';

export interface QuoteStatus {
  text: string;
  error: boolean;
}

type StatusInput = Pick<QuoteState, 'step' | 'produkt' | 'errors' | 'apiError' | 'waiting'>;

function stepHint(step: QuoteState['step'], copy: QuoteFormCopy['quote']): string {
  if (step === 1) return copy.status.product;
  if (step === 2) return copy.status.spec;
  return step === 3 ? copy.status.contact : '';
}

export function quoteStatus(state: StatusInput, copy: QuoteFormCopy): QuoteStatus {
  const key = firstInvalidKey(state.errors, state.produkt);
  const message = key ? state.errors[key] : undefined;
  if (key && message) {
    // `spec.naklad` → pole `naklad` (wpis `naklad.spec.number` ma pierwszeństwo).
    const field = key.startsWith('spec.') ? key.slice('spec.'.length) : key;
    const text = errorMessage({ common: copy.errors, specific: copy.quote.errors, field, key: message });
    return { text, error: true };
  }
  if (state.apiError) return { text: apiErrorMessage(copy.api, state.apiError), error: true };
  if (state.waiting) return { text: copy.quote.waitingTurnstile, error: false };
  return { text: stepHint(state.step, copy.quote), error: false };
}
