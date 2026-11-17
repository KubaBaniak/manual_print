// Pole formularza z makiety: `.f` + etykieta; kontrolkę (input/textarea/select) podaje wywołujący.
// Błąd pola pojawia się pod kontrolką (`<id>-err`); kontrolka wskazuje go przez aria-describedby.
import type { ReactNode } from 'react';

interface FieldProps {
  /** `id` kontrolki; etykieta wskazuje na nią przez `htmlFor`. */
  id: string;
  label: string;
  wide?: boolean;
  half?: boolean;
  /** Gotowy komunikat błędu (już przetłumaczony). */
  error?: string | undefined;
  children: ReactNode;
}

export function errorId(id: string): string {
  return `${id}-err`;
}

export function FieldError({ id, message }: { id: string; message: string | undefined }): ReactNode {
  if (!message) return null;
  return (
    <p className="f-err" id={errorId(id)}>
      <span aria-hidden="true" className="f-err-mark">
        !
      </span>
      {message}
    </p>
  );
}

export function Field({ id, label, wide = false, half = false, error, children }: FieldProps): ReactNode {
  const className = ['f', wide && 'wide', half && 'half', error && 'has-error'].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      {children}
      <FieldError id={id} message={error} />
    </div>
  );
}
