// Pole pliku z makiety (`.file`): niekontrolowany <input type="file">; zmiana `resetKey` je czyści.
import type { ReactNode } from 'react';

import { Field, errorId } from '@/components/islands/parts/Field';
import { QUOTE_FILE_ACCEPT } from '@/lib/forms/client/file-check';

interface FileFieldProps {
  label: string;
  hint: string;
  invalid: boolean;
  error?: string | undefined;
  resetKey: number;
  onFile: (file: File | null) => void;
}

export function FileField({ label, hint, invalid, error, resetKey, onFile }: FileFieldProps): ReactNode {
  return (
    <Field id="q-plik" label={label} wide error={error}>
      <div className="file">
        <input
          key={resetKey}
          id="q-plik"
          name="plik"
          type="file"
          accept={QUOTE_FILE_ACCEPT}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${errorId('q-plik')} q-plik-hint` : 'q-plik-hint'}
          onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        />
        <span className="hint" id="q-plik-hint">
          {hint}
        </span>
      </div>
    </Field>
  );
}
