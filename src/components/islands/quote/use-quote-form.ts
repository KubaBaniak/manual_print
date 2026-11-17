// Stan i akcje formularza wyceny w jednym miejscu (komponenty tylko renderują).
import { useCallback, useReducer, type Dispatch, type RefObject, type SubmitEvent } from 'react';

import { useTurnstile, type TurnstileState } from '@/components/islands/parts/use-turnstile';
import {
  INITIAL_QUOTE_STATE,
  quoteReducer,
  type QuoteAction,
  type QuoteState,
} from '@/components/islands/quote/quote-state';
import { submitQuote } from '@/components/islands/quote/quote-submit';
import { useIsClient, useToday } from '@/components/islands/quote/use-client';
import {
  useProductLinks,
  useServerErrorFocus,
  useStepFocus,
} from '@/components/islands/quote/use-quote-effects';
import type { Lang } from '@/i18n/routes';
import { checkQuoteFile } from '@/lib/forms/client/file-check';
import type { ProductKey } from '@/lib/forms/specs/shared';

/** Opóźnienie przejścia do kroku 2 po kliknięciu produktu (ms, jak w makiecie). */
const ADVANCE_DELAY = 240;

export interface QuoteFormApi {
  state: QuoteState;
  dispatch: Dispatch<QuoteAction>;
  turnstile: TurnstileState;
  /** Formularz działa (po hydracji); wcześniej „Dalej” jest nieaktywne. */
  ready: boolean;
  minDate: string | undefined;
  selectProduct: (key: ProductKey, byPointer: boolean) => void;
  setFile: (file: File | null) => void;
  submit: (event: SubmitEvent<HTMLFormElement>) => void;
}

interface QuoteFormOptions {
  lang: Lang;
  siteKey: string;
  /** Element <form> (fokus legendy i przewinięcie przy zmianie kroku). */
  formRef: RefObject<HTMLFormElement | null>;
}

export function useQuoteForm({ lang, siteKey, formRef }: QuoteFormOptions): QuoteFormApi {
  const [state, dispatch] = useReducer(quoteReducer, INITIAL_QUOTE_STATE);
  const ready = useIsClient();
  const minDate = useToday();
  // Turnstile ładuje się przy pierwszym wejściu na krok 3 (widżet w ukrytym kontenerze bywa zawodny).
  const turnstile = useTurnstile({ siteKey, language: lang, enabled: state.contactSeen });
  useStepFocus(formRef, state);
  useServerErrorFocus(state);
  useProductLinks(dispatch);

  const selectProduct = useCallback((key: ProductKey, byPointer: boolean) => {
    dispatch({ type: 'product', key });
    if (byPointer) {
      window.setTimeout(() => dispatch({ type: 'go', step: 2, focus: true, from: 1 }), ADVANCE_DELAY);
    }
  }, []);
  const setFile = useCallback((file: File | null) => {
    dispatch({ type: 'file', file, error: (file && checkQuoteFile(file)) ?? undefined });
  }, []);

  function submit(event: SubmitEvent<HTMLFormElement>): void {
    submitQuote(event, { state, dispatch, lang, turnstile });
  }

  return { state, dispatch, turnstile, ready, minDate, selectProduct, setFile, submit };
}
