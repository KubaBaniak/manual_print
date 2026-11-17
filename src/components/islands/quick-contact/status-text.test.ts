import { describe, expect, it } from 'vitest';

import type { QuickContactCopy } from '@/components/islands/quick-contact/copy';
import { statusText } from '@/components/islands/quick-contact/status-text';
import { getUi } from '@/i18n/ui';

const { quick, errors, api, privacyLink, turnstileLabel } = getUi('en').forms;
const copy: QuickContactCopy = { eyebrow: 'x', intro: 'y', quick, errors, api, privacyLink, turnstileLabel };

describe('statusText', () => {
  it('pokazuje komunikat pierwszego pola wg kolejności formularza', () => {
    const text = statusText(
      { errors: { zgoda: 'consent.required', mail: 'mail.invalid' }, apiError: undefined, waiting: false },
      copy,
    );
    expect(text).toBe(errors['mail.invalid']);
  });

  it('używa tekstu specyficznego dla formularza szybkiego kontaktu', () => {
    const text = statusText(
      { errors: { zgoda: 'consent.required' }, apiError: undefined, waiting: false },
      copy,
    );
    expect(text).toBe(quick.errors['consent.required']);
  });

  it('bez błędów pól pokazuje błąd API, potem oczekiwanie, potem nic', () => {
    expect(statusText({ errors: {}, apiError: 'mail', waiting: true }, copy)).toBe(api.mail);
    expect(statusText({ errors: {}, apiError: undefined, waiting: true }, copy)).toBe(quick.waitingTurnstile);
    expect(statusText({ errors: {}, apiError: undefined, waiting: false }, copy)).toBe('');
  });
});
