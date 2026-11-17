import { describe, expect, it } from 'vitest';

import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import { INITIAL_QUOTE_STATE } from '@/components/islands/quote/quote-state';
import { quoteStatus } from '@/components/islands/quote/status-text';
import { formsDe } from '@/i18n/ui/forms-de';
import { formsPl } from '@/i18n/ui/forms-pl';

function copyOf(forms: typeof formsPl): QuoteFormCopy {
  const { quote, errors, api, privacyLink, turnstileLabel } = forms;
  return { quote, errors, api, privacyLink, turnstileLabel };
}

const pl = copyOf(formsPl);

describe('quoteStatus', () => {
  it('shows the step hint when there is nothing wrong', () => {
    expect(quoteStatus(INITIAL_QUOTE_STATE, pl)).toEqual({
      text: formsPl.quote.status.product,
      error: false,
    });
    expect(quoteStatus({ ...INITIAL_QUOTE_STATE, step: 4 }, pl).text).toBe('');
  });

  it('prefers quote-specific messages for spec fields', () => {
    const errors = { 'spec.naklad': 'spec.number', 'spec.oprawa': 'spec.option' };
    expect(quoteStatus({ ...INITIAL_QUOTE_STATE, step: 2, errors }, pl)).toEqual({
      text: formsPl.quote.errors['naklad.spec.number'],
      error: true,
    });
  });

  it('translates file and consent errors', () => {
    expect(quoteStatus({ ...INITIAL_QUOTE_STATE, errors: { plik: 'file.too_large' } }, pl).text).toBe(
      formsPl.quote.errors['plik.file.too_large'],
    );
    expect(
      quoteStatus({ ...INITIAL_QUOTE_STATE, errors: { zgoda: 'consent.required' } }, copyOf(formsDe)).text,
    ).toBe(formsDe.errors['consent.required']);
  });

  it('shows API errors and the Turnstile wait', () => {
    expect(quoteStatus({ ...INITIAL_QUOTE_STATE, apiError: 'network' }, pl)).toEqual({
      text: formsPl.api.network,
      error: true,
    });
    expect(quoteStatus({ ...INITIAL_QUOTE_STATE, waiting: true }, pl).text).toBe(
      formsPl.quote.waitingTurnstile,
    );
  });
});
