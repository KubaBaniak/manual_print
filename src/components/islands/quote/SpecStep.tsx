// Krok 2 (płyta M): pola specyfikacji wybranego produktu z src/lib/forms/products.ts.
import type { ReactNode } from 'react';

import { Field, errorId } from '@/components/islands/parts/Field';
import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import type { Lang } from '@/i18n/routes';
import { formatMessage } from '@/lib/forms/client/format';
import { fieldError } from '@/lib/forms/client/messages';
import { getProduct, type SpecField } from '@/lib/forms/products';

interface SpecStepProps {
  active: boolean;
  produkt: string;
  spec: Record<string, string>;
  errors: Record<string, string>;
  lang: Lang;
  copy: QuoteFormCopy['quote'];
  commonErrors: QuoteFormCopy['errors'];
  onChange: (id: string, value: string) => void;
}

interface ControlProps {
  field: SpecField;
  value: string;
  invalid: boolean;
  lang: Lang;
  onChange: (value: string) => void;
}

function SpecControl({ field, value, invalid, lang, onChange }: ControlProps): ReactNode {
  const common = {
    id: `q-s-${field.id}`,
    name: field.id,
    value,
    'aria-invalid': invalid,
    'aria-describedby': invalid ? errorId(`q-s-${field.id}`) : undefined,
  };
  if (field.kind === 'select') {
    return (
      <select {...common} onChange={(event) => onChange(event.target.value)}>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label[lang]}
          </option>
        ))}
      </select>
    );
  }
  const numeric = field.kind === 'number';
  return (
    <input
      {...common}
      type={numeric ? 'number' : 'text'}
      min={numeric ? 1 : undefined}
      step={numeric ? 1 : undefined}
      inputMode={numeric ? 'numeric' : undefined}
      maxLength={numeric ? undefined : 200}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function SpecStep(props: SpecStepProps): ReactNode {
  const { active, produkt, spec, errors, lang, copy, commonErrors, onChange } = props;
  const product = getProduct(produkt);
  const name = product?.name[lang] ?? produkt;
  return (
    <fieldset className="step" data-step="2" hidden={!active}>
      <legend tabIndex={-1}>{formatMessage(copy.legendSpec, { product: name })}</legend>
      <div className="fields">
        {product?.fields.map((field) => (
          <Field
            key={`${produkt}-${field.id}`}
            id={`q-s-${field.id}`}
            label={field.label[lang]}
            wide={field.wide}
            error={fieldError({
              errors,
              name: `spec.${field.id}`,
              common: commonErrors,
              specific: copy.errors,
            })}
          >
            <SpecControl
              field={field}
              value={spec[field.id] ?? ''}
              invalid={`spec.${field.id}` in errors}
              lang={lang}
              onChange={(value) => onChange(field.id, value)}
            />
          </Field>
        ))}
      </div>
      <p className="mono q-hint">{copy.specHint}</p>
    </fieldset>
  );
}
