// Pole formularza z makiety: `.f` + etykieta; kontrolkę (input/textarea/select) podaje wywołujący.
import type { ReactNode } from 'react';

interface FieldProps {
  /** `id` kontrolki; etykieta wskazuje na nią przez `htmlFor`. */
  id: string;
  label: string;
  wide?: boolean;
  half?: boolean;
  children: ReactNode;
}

export function Field({ id, label, wide = false, half = false, children }: FieldProps): ReactNode {
  const className = ['f', wide && 'wide', half && 'half'].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}
