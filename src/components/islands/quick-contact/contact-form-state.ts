// Czysty reducer stanu formularza szybkiego kontaktu (testowany bez DOM).
import type { SubmitErrorKey } from '@/lib/forms/client/submit-form';
import { EMPTY_CONTACT, type ContactValues } from '@/lib/forms/client/validate-contact';

type ContactStatus = 'idle' | 'sending' | 'sent';

export interface ContactState {
  values: ContactValues;
  /** Pole → klucz błędu (zod/serwer). */
  errors: Record<string, string>;
  status: ContactStatus;
  /** Błąd odpowiedzi API albo sieci (do ponowienia). */
  apiError: SubmitErrorKey | undefined;
  /** Użytkownik kliknął „Wyślij”, zanim Turnstile zdążył wydać token. */
  waiting: boolean;
  sentMail: string;
}

export type ContactAction =
  | { type: 'set'; name: keyof ContactValues; value: string | boolean }
  | { type: 'open' }
  | { type: 'invalid'; errors: Record<string, string> }
  | { type: 'waiting' }
  | { type: 'failed'; error: SubmitErrorKey; fields?: Record<string, string> }
  | { type: 'sending' }
  | { type: 'sent' };

export const INITIAL_CONTACT_STATE: ContactState = {
  values: EMPTY_CONTACT,
  errors: {},
  status: 'idle',
  apiError: undefined,
  waiting: false,
  sentMail: '',
};

function withoutKey(record: Record<string, string>, key: string): Record<string, string> {
  const copy = { ...record };
  delete copy[key];
  return copy;
}

export function contactReducer(state: ContactState, action: ContactAction): ContactState {
  switch (action.type) {
    case 'set':
      return {
        ...state,
        values: { ...state.values, [action.name]: action.value },
        errors: withoutKey(state.errors, action.name),
      };
    case 'open':
      // Po wysłaniu okno wraca do pustego formularza; po błędzie zostają wpisane dane.
      return state.status === 'sent'
        ? INITIAL_CONTACT_STATE
        : { ...state, errors: {}, apiError: undefined, waiting: false };
    case 'invalid':
      return { ...state, errors: action.errors, apiError: undefined, waiting: false };
    case 'waiting':
      return { ...state, errors: {}, apiError: undefined, waiting: true };
    case 'failed':
      return {
        ...state,
        status: 'idle',
        apiError: action.error,
        errors: action.fields ?? {},
        waiting: false,
      };
    case 'sending':
      return { ...state, status: 'sending', errors: {}, apiError: undefined, waiting: false };
    case 'sent':
      return { ...INITIAL_CONTACT_STATE, status: 'sent', sentMail: state.values.mail.trim() };
  }
}
