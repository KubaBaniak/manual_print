// Czysty reducer stanu formularza wyceny (testowany bez DOM): krok, produkt, specyfikacja, kontakt, plik,
// błędy i wysyłka. Dane zostają po błędzie serwera i po wysłaniu (karta zlecenia obok to kopia zapytania);
// czyści je dopiero „Nowe zapytanie”.
import type { SubmitErrorKey } from '@/lib/forms/client/submit-form';
import { defaultSpec } from '@/lib/forms/products';
import type { ProductKey } from '@/lib/forms/specs/shared';

export type QuoteStep = 1 | 2 | 3 | 4;

export interface QuoteValues {
  imie: string;
  firma: string;
  tel: string;
  mail: string;
  termin: string;
  uwagi: string;
  zgoda: boolean;
  /** Honeypot: człowiek nigdy go nie widzi ani nie wypełnia. */
  website: string;
}

export interface QuoteState {
  step: QuoteStep;
  /** Kierunek ostatniej zmiany kroku (animacja wjazdu); 0 = bez animacji. */
  dir: -1 | 0 | 1;
  /** Po zmianie kroku fokus idzie na legendę (nie przy wyborze z przycisku oferty). */
  focusStep: boolean;
  /** Krok 3 był już widoczny (od tej chwili działa Turnstile). */
  contactSeen: boolean;
  produkt: ProductKey;
  spec: Record<string, string>;
  values: QuoteValues;
  file: File | null;
  /** Zmiana klucza czyści niekontrolowane pole pliku. */
  fileKey: number;
  /** Klucz pola (`mail`, `plik`, `spec`, `spec.<id>`) → klucz komunikatu. */
  errors: Record<string, string>;
  sending: boolean;
  apiError: SubmitErrorKey | undefined;
  waiting: boolean;
  sentMail: string;
  /** Ostatnio zmieniony wiersz karty zlecenia (`n` rośnie, żeby błysk zadziałał ponownie). */
  changed: { id: string; n: number } | null;
  /** Rośnie po błędach pól z serwera: efekt przenosi wtedy fokus na pierwsze takie pole. */
  errorFocus: number;
}

type TextName = Exclude<keyof QuoteValues, 'zgoda'>;

export type QuoteAction =
  | { type: 'product'; key: ProductKey }
  | { type: 'preselect'; key: ProductKey }
  | { type: 'spec'; id: string; value: string }
  | { type: 'set'; name: TextName; value: string }
  | { type: 'consent'; value: boolean }
  | { type: 'file'; file: File | null; error?: string }
  | { type: 'go'; step: QuoteStep; focus: boolean; from?: QuoteStep }
  | { type: 'invalid'; errors: Record<string, string> }
  | { type: 'waiting' }
  | { type: 'sending' }
  | { type: 'failed'; error: SubmitErrorKey; fields?: Record<string, string>; step?: QuoteStep }
  | { type: 'sent' }
  | { type: 'reset' };

const EMPTY_VALUES: QuoteValues = {
  imie: '',
  firma: '',
  tel: '',
  mail: '',
  termin: '',
  uwagi: '',
  zgoda: false,
  website: '',
};

export const INITIAL_QUOTE_STATE: QuoteState = {
  step: 1,
  dir: 0,
  focusStep: false,
  contactSeen: false,
  produkt: 'broszura',
  spec: defaultSpec('broszura'),
  values: EMPTY_VALUES,
  file: null,
  fileKey: 0,
  errors: {},
  sending: false,
  apiError: undefined,
  waiting: false,
  sentMail: '',
  changed: null,
  errorFocus: 0,
};

function withoutKey(record: Record<string, string>, key: string): Record<string, string> {
  if (!Object.hasOwn(record, key)) return record;
  const copy = { ...record };
  delete copy[key];
  return copy;
}

function flash(state: QuoteState, id: string): QuoteState['changed'] {
  return { id, n: (state.changed?.n ?? 0) + 1 };
}

function goTo(state: QuoteState, step: QuoteStep, focus: boolean): QuoteState {
  if (step === state.step) return { ...state, focusStep: focus };
  const dir = step > state.step ? 1 : -1;
  const contactSeen = state.contactSeen || step === 3;
  return {
    ...state,
    step,
    dir,
    focusStep: focus,
    contactSeen,
    errors: {},
    apiError: undefined,
    waiting: false,
  };
}

function selectProduct(state: QuoteState, key: ProductKey): QuoteState {
  if (key === state.produkt) return state;
  // Jak w makiecie: nowy produkt = nowe pola z wartościami domyślnymi.
  return { ...state, produkt: key, spec: defaultSpec(key), errors: {}, changed: flash(state, 'product') };
}

/** „Nowe zapytanie”: zostają dane osoby (imię, firma, telefon, e-mail), reszta wraca do początku. */
function newQuote(state: QuoteState): QuoteState {
  const { imie, firma, tel, mail } = state.values;
  return {
    ...INITIAL_QUOTE_STATE,
    values: { ...EMPTY_VALUES, imie, firma, tel, mail },
    contactSeen: state.contactSeen,
    errorFocus: state.errorFocus,
    fileKey: state.fileKey + 1,
    dir: -1,
    focusStep: true,
  };
}

function setField(state: QuoteState, action: { name: TextName; value: string }): QuoteState {
  const changed = action.name === 'termin' ? flash(state, 'termin') : state.changed;
  return {
    ...state,
    values: { ...state.values, [action.name]: action.value },
    errors: withoutKey(state.errors, action.name),
    changed,
  };
}

function fail(state: QuoteState, action: Extract<QuoteAction, { type: 'failed' }>): QuoteState {
  const base = action.step ? goTo(state, action.step, false) : state;
  const errorFocus = action.fields ? state.errorFocus + 1 : state.errorFocus;
  return {
    ...base,
    sending: false,
    waiting: false,
    apiError: action.error,
    errors: action.fields ?? {},
    errorFocus,
  };
}

function reduceEdit(state: QuoteState, action: QuoteAction): QuoteState {
  switch (action.type) {
    case 'product':
      return selectProduct(state, action.key);
    case 'spec':
      return {
        ...state,
        spec: { ...state.spec, [action.id]: action.value },
        errors: withoutKey(withoutKey(state.errors, `spec.${action.id}`), 'spec'),
        changed: flash(state, action.id),
      };
    case 'set':
      return setField(state, action);
    case 'consent':
      return {
        ...state,
        values: { ...state.values, zgoda: action.value },
        errors: withoutKey(state.errors, 'zgoda'),
      };
    case 'file': {
      const errors = withoutKey(state.errors, 'plik');
      return {
        ...state,
        file: action.file,
        errors: action.error ? { ...errors, plik: action.error } : errors,
        changed: flash(state, 'plik'),
      };
    }
    default:
      return state;
  }
}

function reduceSubmit(state: QuoteState, action: QuoteAction): QuoteState {
  switch (action.type) {
    case 'invalid':
      return { ...state, errors: action.errors, apiError: undefined, waiting: false };
    case 'waiting':
      return { ...state, errors: {}, apiError: undefined, waiting: true };
    case 'sending':
      return { ...state, sending: true, errors: {}, apiError: undefined, waiting: false };
    case 'failed':
      return fail(state, action);
    case 'sent':
      return { ...goTo(state, 4, true), sending: false, sentMail: state.values.mail.trim() };
    default:
      return reduceEdit(state, action);
  }
}

export function quoteReducer(state: QuoteState, action: QuoteAction): QuoteState {
  switch (action.type) {
    case 'go':
      return action.from && action.from !== state.step ? state : goTo(state, action.step, action.focus);
    case 'preselect': {
      if (state.step > 1 && state.step < 4 && state.produkt === action.key) return state;
      const base = state.step === 4 ? newQuote(state) : state;
      return goTo(selectProduct(base, action.key), 2, false);
    }
    case 'reset':
      return newQuote(state);
    default:
      return reduceSubmit(state, action);
  }
}
