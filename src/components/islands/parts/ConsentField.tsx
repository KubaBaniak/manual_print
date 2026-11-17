// Zgoda RODO: checkbox + tekst z linkiem do polityki prywatności w miejscu `{link}`.
import type { ChangeEvent, ReactNode } from 'react';

import { FieldError } from '@/components/islands/parts/Field';
import { splitLink } from '@/lib/forms/client/format';

interface ConsentFieldProps {
  id: string;
  /** Tekst z miejscem `{link}`. */
  text: string;
  linkText: string;
  linkHref: string;
  checked: boolean;
  invalid: boolean;
  /** Komunikat błędu pod zgodą. */
  error?: string | undefined;
  describedBy?: string;
  onChange: (checked: boolean) => void;
}

export function ConsentField(props: ConsentFieldProps): ReactNode {
  const { id, text, linkText, linkHref, checked, invalid, error, describedBy, onChange } = props;
  const { before, after } = splitLink(text);
  return (
    <div className={error ? 'consent-wrap has-error' : 'consent-wrap'}>
      <label className="consent" htmlFor={id}>
        <input
          type="checkbox"
          id={id}
          name="zgoda"
          checked={checked}
          required
          aria-invalid={invalid}
          aria-describedby={error ? `${id}-err` : describedBy}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked)}
        />
        <span>
          {before}
          <a href={linkHref} target="_blank" rel="noopener">
            {linkText}
          </a>
          {after}
        </span>
      </label>
      <FieldError id={id} message={error} />
    </div>
  );
}
