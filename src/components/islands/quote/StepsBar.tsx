// Pasek postępu C → M → Y → K i licznik kroków (aria-live) z makiety wariantu 6.
import type { ReactNode } from 'react';

import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import type { QuoteStep } from '@/components/islands/quote/quote-state';
import { formatMessage } from '@/lib/forms/client/format';

interface StepsBarProps {
  step: QuoteStep;
  copy: QuoteFormCopy['quote'];
}

const PLATES = [
  { n: 1, className: 'sc', letter: 'C', key: 'product' },
  { n: 2, className: 'sm', letter: 'M', key: 'spec' },
  { n: 3, className: 'sy', letter: 'Y', key: 'contact' },
  { n: 4, className: 'sk', letter: 'K', key: 'sent' },
] as const;

function plateState(n: number, step: QuoteStep): string {
  if (n < step || step === 4) return 'done';
  return n === step ? 'current' : '';
}

function countText(step: QuoteStep, copy: StepsBarProps['copy']): [string, string] {
  if (step === 4) return [copy.done, copy.allPlates];
  const remaining = [copy.remaining.two, copy.remaining.one, copy.remaining.last][step - 1] ?? '';
  return [formatMessage(copy.stepCount, { n: step }), remaining];
}

export function StepsBar({ step, copy }: StepsBarProps): ReactNode {
  const [count, remaining] = countText(step, copy);
  return (
    <>
      <ol className="steps" aria-label={copy.progress}>
        {PLATES.map((plate) => {
          const state = plateState(plate.n, step);
          return (
            <li
              key={plate.key}
              className={[plate.className, state].filter(Boolean).join(' ')}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <i />
              <span>
                <b aria-hidden="true">{plate.letter}</b>
                {copy.steps[plate.key]}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="step-count mono" aria-live="polite">
        <span>{count}</span>
        <span>{remaining}</span>
      </p>
    </>
  );
}
