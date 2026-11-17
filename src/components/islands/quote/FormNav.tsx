// Nawigacja kroków: „Wstecz”, linia statusu (aria-live) i przycisk „Dalej” / „Wyślij zapytanie”.
import type { ReactNode } from 'react';

import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import { STATUS_ID } from '@/components/islands/quote/ids';
import type { QuoteStep } from '@/components/islands/quote/quote-state';

interface FormNavProps {
  step: QuoteStep;
  copy: QuoteFormCopy['quote'];
  status: { text: string; error: boolean };
  sending: boolean;
  retry: boolean;
  /** Przycisk jest nieaktywny do hydracji (bez niej przeglądarka wysłałaby formularz GET-em). */
  ready: boolean;
  onBack: () => void;
}

function nextLabel({ step, copy, sending, retry }: FormNavProps): string {
  if (step === 1) return copy.next.spec;
  if (step === 2) return copy.next.contact;
  if (sending) return copy.sending;
  return retry ? copy.retry : copy.next.send;
}

export function FormNav(props: FormNavProps): ReactNode {
  const { step, copy, status, sending, ready, onBack } = props;
  return (
    <div className="form-nav" hidden={step === 4}>
      <button className="back" type="button" hidden={step === 1 || step === 4} onClick={onBack}>
        {copy.back}
      </button>
      <p className="status" id={STATUS_ID} role="status" data-state={status.error ? 'error' : undefined}>
        {status.text}
      </p>
      <button className="btn" type="submit" disabled={!ready || sending}>
        {nextLabel(props)}
        <span className="arr" aria-hidden="true">
          →
        </span>
        <span className="marks" aria-hidden="true" />
      </button>
    </div>
  );
}
