// Krótka informacja o przetwarzaniu danych pod przyciskiem wysyłki (bez pola do zaznaczenia).
import type { ReactNode } from 'react';

import { splitLink } from '@/lib/forms/client/format';

interface PrivacyNoteProps {
  /** Tekst z miejscem `{link}`. */
  text: string;
  linkText: string;
  linkHref: string;
  /** Ukrycie bez usuwania z HTML (np. poza krokiem kontaktowym formularza wyceny). */
  hidden?: boolean;
}

export function PrivacyNote({ text, linkText, linkHref, hidden }: PrivacyNoteProps): ReactNode {
  const { before, after } = splitLink(text);
  return (
    <p className="form-info" hidden={hidden}>
      {before}
      <a href={linkHref} target="_blank" rel="noopener">
        {linkText}
      </a>
      {after}
    </p>
  );
}
