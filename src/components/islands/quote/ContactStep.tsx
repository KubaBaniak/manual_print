// Krok 3 (płyta Y): dane kontaktowe, termin, uwagi, plik, zgoda RODO i Turnstile.
import type { ReactNode, RefObject } from 'react';

import { ConsentField } from '@/components/islands/parts/ConsentField';
import { Field, errorId } from '@/components/islands/parts/Field';
import { Honeypot } from '@/components/islands/parts/Honeypot';
import { TurnstileBox } from '@/components/islands/parts/TurnstileBox';
import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import { FileField } from '@/components/islands/quote/FileField';
import { STATUS_ID } from '@/components/islands/quote/ids';
import type { QuoteValues } from '@/components/islands/quote/quote-state';
import { fieldError } from '@/lib/forms/client/messages';

type TextName = 'imie' | 'firma' | 'tel' | 'mail' | 'termin' | 'uwagi';

export interface ContactStepProps {
  active: boolean;
  values: QuoteValues;
  errors: Record<string, string>;
  copy: QuoteFormCopy;
  privacyHref: string;
  fileKey: number;
  /** Najwcześniejszy termin (dziś); ustawiany po montażu, żeby HTML z buildu się nie zestarzał. */
  minDate: string | undefined;
  turnstileRef: RefObject<HTMLDivElement | null>;
  onText: (name: TextName, value: string) => void;
  onConsent: (checked: boolean) => void;
  onFile: (file: File | null) => void;
}

interface InputProps {
  step: ContactStepProps;
  name: TextName;
  label: string;
  half?: boolean;
  wide?: boolean;
  control?: { type?: string; autoComplete?: string; placeholder?: string; required?: boolean; min?: string };
}

function messageFor(step: ContactStepProps, name: string): string | undefined {
  return fieldError({
    errors: step.errors,
    name,
    common: step.copy.errors,
    specific: step.copy.quote.errors,
  });
}

function Input({ step, name, label, half, wide, control = {} }: InputProps): ReactNode {
  const error = messageFor(step, name);
  const invalid = error !== undefined;
  return (
    <Field id={`q-${name}`} label={label} half={half} wide={wide} error={error}>
      <input
        {...control}
        id={`q-${name}`}
        name={name}
        value={step.values[name]}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId(`q-${name}`) : undefined}
        onChange={(event) => step.onText(name, event.target.value)}
      />
    </Field>
  );
}

function Notes({ step }: { step: ContactStepProps }): ReactNode {
  const { quote } = step.copy;
  return (
    <Field id="q-uwagi" label={quote.notes} wide error={messageFor(step, 'uwagi')}>
      <textarea
        id="q-uwagi"
        name="uwagi"
        maxLength={3000}
        value={step.values.uwagi}
        placeholder={quote.notesPlaceholder}
        aria-invalid={'uwagi' in step.errors}
        onChange={(event) => step.onText('uwagi', event.target.value)}
      />
    </Field>
  );
}

function ContactFooter({ step }: { step: ContactStepProps }): ReactNode {
  const { copy, errors } = step;
  const invalid = 'zgoda' in errors;
  const error = messageFor(step, 'zgoda');
  return (
    <>
      <ConsentField
        id="q-zgoda"
        text={copy.quote.consent}
        linkText={copy.privacyLink}
        linkHref={step.privacyHref}
        checked={step.values.zgoda}
        invalid={invalid}
        error={error}
        describedBy={invalid ? STATUS_ID : undefined}
        onChange={step.onConsent}
      />
      <Honeypot />
      <TurnstileBox containerRef={step.turnstileRef} label={copy.turnstileLabel} />
    </>
  );
}

export function ContactStep(props: ContactStepProps): ReactNode {
  const { copy, errors } = props;
  const { quote } = copy;
  return (
    <fieldset className="step" data-step="3" hidden={!props.active}>
      <legend tabIndex={-1}>{quote.legendContact}</legend>
      <div className="fields">
        <Input step={props} name="imie" label={quote.name} control={{ autoComplete: 'name' }} />
        <Input
          step={props}
          name="firma"
          label={quote.company}
          control={{ autoComplete: 'organization', placeholder: quote.companyPlaceholder }}
        />
        <Input
          step={props}
          name="tel"
          label={quote.phone}
          control={{ type: 'tel', autoComplete: 'tel', placeholder: quote.phonePlaceholder }}
        />
        <Input
          step={props}
          name="mail"
          label={quote.mail}
          half
          control={{ type: 'email', autoComplete: 'email', required: true }}
        />
        <Input
          step={props}
          name="termin"
          label={quote.deadline}
          control={{ type: 'date', min: props.minDate }}
        />
        <Notes step={props} />
        <FileField
          label={quote.file}
          hint={quote.fileHint}
          invalid={'plik' in errors}
          error={messageFor(props, 'plik')}
          resetKey={props.fileKey}
          onFile={props.onFile}
        />
      </div>
      <ContactFooter step={props} />
    </fieldset>
  );
}
