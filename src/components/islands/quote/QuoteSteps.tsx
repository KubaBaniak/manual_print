// Cztery widoki formularza wyceny (widoczny jest jeden): produkt, specyfikacja, kontakt, wysłane.
import type { ReactNode } from 'react';

import { ContactStep } from '@/components/islands/quote/ContactStep';
import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import { ProductStep } from '@/components/islands/quote/ProductStep';
import { SentStep } from '@/components/islands/quote/SentStep';
import { SpecStep } from '@/components/islands/quote/SpecStep';
import type { QuoteFormApi } from '@/components/islands/quote/use-quote-form';
import type { Lang } from '@/i18n/routes';

interface QuoteStepsProps {
  form: QuoteFormApi;
  lang: Lang;
  copy: QuoteFormCopy;
  privacyHref: string;
}

export function QuoteSteps({ form, lang, copy, privacyHref }: QuoteStepsProps): ReactNode {
  const { state, dispatch } = form;
  const { quote } = copy;
  return (
    <>
      <ProductStep
        active={state.step === 1}
        produkt={state.produkt}
        lang={lang}
        legend={quote.legendProduct}
        onSelect={form.selectProduct}
      />
      <SpecStep
        active={state.step === 2}
        produkt={state.produkt}
        spec={state.spec}
        errors={state.errors}
        lang={lang}
        copy={quote}
        commonErrors={copy.errors}
        onChange={(id, value) => dispatch({ type: 'spec', id, value })}
      />
      <ContactStep
        active={state.step === 3}
        values={state.values}
        errors={state.errors}
        copy={copy}
        privacyHref={privacyHref}
        fileKey={state.fileKey}
        minDate={form.minDate}
        turnstileRef={form.turnstile.containerRef}
        onText={(name, value) => dispatch({ type: 'set', name, value })}
        onConsent={(value) => dispatch({ type: 'consent', value })}
        onFile={form.setFile}
      />
      <SentStep
        active={state.step === 4}
        mail={state.sentMail}
        copy={quote}
        onNew={() => dispatch({ type: 'reset' })}
      />
    </>
  );
}
