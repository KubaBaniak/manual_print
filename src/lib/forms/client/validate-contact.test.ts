import { describe, expect, it } from 'vitest';

import { getUi } from '@/i18n/ui';
import { apiErrorMessage, errorMessage } from '@/lib/forms/client/messages';
import {
  buildContactPayload,
  EMPTY_CONTACT,
  firstInvalidField,
  validateContact,
} from '@/lib/forms/client/validate-contact';

const valid = { ...EMPTY_CONTACT, wiadomosc: ' Cześć ', mail: 'a@b.pl' };

describe('validateContact', () => {
  it('poprawne dane (bez tokenu Turnstile) nie dają błędów', () => {
    expect(validateContact(valid, 'pl')).toEqual({});
  });

  it('nie wymaga pola zgody (żądanie bez zgody przechodzi walidację)', () => {
    expect(validateContact(valid, 'pl').zgoda).toBeUndefined();
    expect(validateContact(valid, 'pl')).toEqual({});
  });

  it('puste pola zwracają klucze zod per pole', () => {
    expect(validateContact(EMPTY_CONTACT, 'pl')).toEqual({
      wiadomosc: 'required',
      mail: 'mail.invalid',
    });
  });

  it('wiadomość z samych spacji to required, a za długa to too_long', () => {
    expect(validateContact({ ...valid, wiadomosc: '   ' }, 'pl').wiadomosc).toBe('required');
    expect(validateContact({ ...valid, wiadomosc: 'x'.repeat(5001) }, 'pl').wiadomosc).toBe('too_long');
  });

  it('wypełniony honeypot jest błędem spam', () => {
    expect(validateContact({ ...valid, website: 'http://x' }, 'pl').website).toBe('spam');
  });
});

describe('buildContactPayload', () => {
  it('przycina i pomija puste pola opcjonalne', () => {
    const payload = buildContactPayload(valid, { lang: 'de', turnstile: 'tok' });
    expect(payload).toMatchObject({
      wiadomosc: 'Cześć',
      tel: undefined,
      firma: undefined,
      lang: 'de',
      turnstile: 'tok',
    });
  });
});

describe('firstInvalidField', () => {
  it('wybiera pole wg kolejności formularza', () => {
    expect(firstInvalidField({ firma: 'x', mail: 'y' })).toBe('mail');
    expect(firstInvalidField({})).toBeUndefined();
  });
});

describe('errorMessage', () => {
  const pl = getUi('pl').forms;

  it('pole.klucz z formularza ma pierwszeństwo przed wspólnym', () => {
    expect(
      errorMessage({ common: pl.errors, specific: pl.quick.errors, field: 'wiadomosc', key: 'required' }),
    ).toBe('Napisz kilka słów wiadomości.');
    expect(
      errorMessage({ common: pl.errors, specific: pl.quick.errors, field: 'mail', key: 'mail.invalid' }),
    ).toBe('Podaj poprawny e-mail.');
  });

  it('nieznany klucz wraca bez zmian, a kody API mają teksty', () => {
    expect(errorMessage({ common: pl.errors, specific: pl.quick.errors, field: 'x', key: 'nope' })).toBe(
      'nope',
    );
    expect(apiErrorMessage(pl.api, 'network')).toContain('połączenia');
  });

  it('każdy klucz zod ma tłumaczenie w każdym języku', () => {
    for (const lang of ['pl', 'en', 'de'] as const) {
      const errors = getUi(lang).forms.errors;
      expect(Object.keys(errors).length).toBe(Object.keys(pl.errors).length);
    }
  });
});
