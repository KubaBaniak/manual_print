// Efekty uboczne wyspy wyceny: fokus i przewinięcie przy zmianie kroku oraz wybór produktu z przycisków
// oferty i z adresu (`?produkt=`).
import { useEffect, useRef, type Dispatch, type RefObject } from 'react';

import type { QuoteAction, QuoteState, QuoteStep } from '@/components/islands/quote/quote-state';
import { focusError } from '@/components/islands/quote/quote-submit';
import {
  productFromSearch,
  QUOTE_PRODUCT_EVENT,
  takePendingProduct,
  toProductKey,
} from '@/lib/forms/client/product-link';

/** Odstęp formularza od dolnej krawędzi przyklejonego nagłówka przy przewijaniu (px). */
const SCROLL_GAP = 20;

function headerBottom(): number {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  return (header?.getBoundingClientRect().bottom ?? 0) + SCROLL_GAP;
}

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Po zmianie kroku: fokus na legendzie (albo nagłówku „wysłane”) i formularz z powrotem w widoku. */
export function useStepFocus(
  formRef: RefObject<HTMLFormElement | null>,
  view: { step: QuoteStep; focusStep: boolean },
): void {
  const { step, focusStep } = view;
  const previous = useRef(step);
  useEffect(() => {
    const changed = previous.current !== step;
    previous.current = step;
    const form = formRef.current;
    if (!changed || !focusStep || !form) return;
    form.querySelector<HTMLElement>(`[data-step="${step}"] :is(legend, h3)`)?.focus({ preventScroll: true });
    const top = form.getBoundingClientRect().top - headerBottom();
    if (top < 0) window.scrollBy({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [formRef, step, focusStep]);
}

/** Produkt z przycisku „Wycena …” (także kliknięty przed hydracją) i z `?produkt=` w adresie. */
export function useProductLinks(dispatch: Dispatch<QuoteAction>): void {
  useEffect(() => {
    const initial = takePendingProduct() ?? productFromSearch(window.location.search);
    if (initial) dispatch({ type: 'preselect', key: initial });

    function onProduct(event: Event): void {
      takePendingProduct();
      const key = event instanceof CustomEvent ? toProductKey(String(event.detail)) : undefined;
      if (key) dispatch({ type: 'preselect', key });
    }
    document.addEventListener(QUOTE_PRODUCT_EVENT, onProduct);
    return () => document.removeEventListener(QUOTE_PRODUCT_EVENT, onProduct);
  }, [dispatch]);
}

/** Po odpowiedzi serwera z błędami pól: fokus na pierwszym z nich (już po przełączeniu kroku). */
export function useServerErrorFocus(state: Pick<QuoteState, 'errorFocus' | 'errors' | 'produkt'>): void {
  const { errorFocus, errors, produkt } = state;
  const handled = useRef(errorFocus);
  useEffect(() => {
    if (handled.current === errorFocus) return;
    handled.current = errorFocus;
    focusError(errors, produkt);
  }, [errorFocus, errors, produkt]);
}
