// Stan „wysłane” (płyta K): potwierdzenie z adresem e-mail i przycisk nowego zapytania.
import type { ReactNode } from 'react';

import type { QuoteFormCopy } from '@/components/islands/quote/copy';

interface SentStepProps {
  active: boolean;
  mail: string;
  copy: QuoteFormCopy['quote'];
  onNew: () => void;
}

export function SentStep({ active, mail, copy, onNew }: SentStepProps): ReactNode {
  const [before = '', after = ''] = copy.sentText.split('{mail}');
  return (
    <div className="step sent" data-step="4" hidden={!active}>
      <div className="plate-k" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h3 tabIndex={-1}>{copy.sentTitle}</h3>
      <p>
        {before}
        <strong>{mail}</strong>
        {after}
      </p>
      <button className="btn btn-dark btn-sm" type="button" onClick={onNew}>
        {copy.newQuote}
        <span className="arr" aria-hidden="true">
          →
        </span>
        <span className="marks" aria-hidden="true" />
      </button>
    </div>
  );
}
