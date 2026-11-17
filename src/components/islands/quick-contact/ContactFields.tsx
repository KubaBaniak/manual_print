// Pola formularza szybkiego kontaktu (kolejność i klasy 1:1 z makiety wariantu 6).
import type { ReactNode } from 'react';

import { ConsentField } from '@/components/islands/parts/ConsentField';
import { Field, errorId } from '@/components/islands/parts/Field';
import type { QuickContactCopy } from '@/components/islands/quick-contact/copy';
import type { ContactForm } from '@/components/islands/quick-contact/use-contact-form';
import { fieldError } from '@/lib/forms/client/messages';

interface ContactFieldsProps {
  copy: QuickContactCopy;
  form: ContactForm;
  privacyHref: string;
}

const STATUS_ID = 'qc-status';

interface InputFieldProps {
  copy: QuickContactCopy;
  form: ContactForm;
  name: 'mail' | 'tel' | 'firma';
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  wide?: boolean;
}

function messageFor(copy: QuickContactCopy, form: ContactForm, name: string): string | undefined {
  return fieldError({ errors: form.errors, name, common: copy.errors, specific: copy.quick.errors });
}

function describedBy(
  id: string,
  error: string | undefined,
  required: boolean | undefined,
): string | undefined {
  if (error) return errorId(id);
  return required ? STATUS_ID : undefined;
}

function InputField({ copy, form, name, id, label, wide, ...control }: InputFieldProps): ReactNode {
  const error = messageFor(copy, form, name);
  return (
    <Field id={id} label={label} wide={wide} error={error}>
      <input
        {...control}
        id={id}
        name={name}
        value={form.values[name]}
        aria-invalid={name in form.errors}
        aria-describedby={describedBy(id, error, control.required)}
        onChange={(event) => form.setValue(name, event.target.value)}
      />
    </Field>
  );
}

function MessageField({ copy, form }: Pick<ContactFieldsProps, 'copy' | 'form'>): ReactNode {
  const error = messageFor(copy, form, 'wiadomosc');
  return (
    <Field id="qc-msg" label={copy.quick.message} wide error={error}>
      <textarea
        id="qc-msg"
        name="wiadomosc"
        required
        data-autofocus
        value={form.values.wiadomosc}
        placeholder={copy.quick.messagePlaceholder}
        aria-invalid={'wiadomosc' in form.errors}
        aria-describedby={error ? errorId('qc-msg') : STATUS_ID}
        onChange={(event) => form.setValue('wiadomosc', event.target.value)}
      />
    </Field>
  );
}

export function ContactFields({ copy, form, privacyHref }: ContactFieldsProps): ReactNode {
  const { quick } = copy;
  return (
    <>
      <div className="fields">
        <MessageField copy={copy} form={form} />
        <InputField
          copy={copy}
          form={form}
          name="mail"
          id="qc-mail"
          label={quick.mail}
          type="email"
          autoComplete="email"
          required
        />
        <InputField
          copy={copy}
          form={form}
          name="tel"
          id="qc-tel"
          label={quick.phone}
          type="tel"
          autoComplete="tel"
          placeholder={quick.phonePlaceholder}
        />
        <InputField
          copy={copy}
          form={form}
          name="firma"
          id="qc-firma"
          label={quick.company}
          autoComplete="organization"
          wide
        />
      </div>
      <ConsentField
        id="qc-zgoda"
        text={quick.consent}
        linkText={copy.privacyLink}
        linkHref={privacyHref}
        checked={form.values.zgoda}
        invalid={'zgoda' in form.errors}
        error={messageFor(copy, form, 'zgoda')}
        describedBy={STATUS_ID}
        onChange={(checked) => form.setValue('zgoda', checked)}
      />
    </>
  );
}
