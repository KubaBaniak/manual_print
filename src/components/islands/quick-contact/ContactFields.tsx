// Pola formularza szybkiego kontaktu (kolejność i klasy 1:1 z makiety wariantu 6).
import type { ReactNode } from 'react';

import { ConsentField } from '@/components/islands/parts/ConsentField';
import { Field } from '@/components/islands/parts/Field';
import type { QuickContactCopy } from '@/components/islands/quick-contact/copy';
import type { ContactForm } from '@/components/islands/quick-contact/use-contact-form';

interface ContactFieldsProps {
  copy: QuickContactCopy;
  form: ContactForm;
  privacyHref: string;
}

const STATUS_ID = 'qc-status';

interface InputFieldProps {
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

function InputField({ form, name, id, label, wide, ...control }: InputFieldProps): ReactNode {
  return (
    <Field id={id} label={label} wide={wide}>
      <input
        {...control}
        id={id}
        name={name}
        value={form.values[name]}
        aria-invalid={name in form.errors}
        aria-describedby={control.required ? STATUS_ID : undefined}
        onChange={(event) => form.setValue(name, event.target.value)}
      />
    </Field>
  );
}

function MessageField({ copy, form }: Pick<ContactFieldsProps, 'copy' | 'form'>): ReactNode {
  return (
    <Field id="qc-msg" label={copy.quick.message} wide>
      <textarea
        id="qc-msg"
        name="wiadomosc"
        required
        data-autofocus
        value={form.values.wiadomosc}
        placeholder={copy.quick.messagePlaceholder}
        aria-invalid={'wiadomosc' in form.errors}
        aria-describedby={STATUS_ID}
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
          form={form}
          name="mail"
          id="qc-mail"
          label={quick.mail}
          type="email"
          autoComplete="email"
          required
        />
        <InputField
          form={form}
          name="tel"
          id="qc-tel"
          label={quick.phone}
          type="tel"
          autoComplete="tel"
          placeholder={quick.phonePlaceholder}
        />
        <InputField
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
        describedBy={STATUS_ID}
        onChange={(checked) => form.setValue('zgoda', checked)}
      />
    </>
  );
}
