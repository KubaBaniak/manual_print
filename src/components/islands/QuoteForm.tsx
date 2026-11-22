// Formularz wyceny (zadania 3.10-3.12): trzy kroki + stan „wysłane”, pasek C → M → Y → K i karta zlecenia
// budowana na żywo. Markup i klasy 1:1 z makiety wariantu 6 (.qform, .steps, .prod, .ticket, .sent).
// Montowany w QuoteSection.astro (`client:visible`); bez JS sekcja pokazuje notkę i dane kontaktowe.
import { useRef, type ReactNode } from 'react';

import { PrivacyNote } from '@/components/islands/parts/PrivacyNote';
import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import { FormNav } from '@/components/islands/quote/FormNav';
import { QuoteSteps } from '@/components/islands/quote/QuoteSteps';
import { quoteStatus } from '@/components/islands/quote/status-text';
import { StepsBar } from '@/components/islands/quote/StepsBar';
import { Ticket } from '@/components/islands/quote/Ticket';
import { useQuoteForm } from '@/components/islands/quote/use-quote-form';
import type { Lang } from '@/i18n/routes';

interface QuoteFormProps {
  lang: Lang;
  siteKey: string;
  copy: QuoteFormCopy;
  privacyHref: string;
  /** `id` nagłówka sekcji, który nazywa formularz. */
  labelledBy: string;
}

export function QuoteForm({ lang, siteKey, copy, privacyHref, labelledBy }: QuoteFormProps): ReactNode {
  const formRef = useRef<HTMLFormElement | null>(null);
  const form = useQuoteForm({ lang, siteKey, formRef });
  const { state, dispatch } = form;
  return (
    <>
      <form
        ref={formRef}
        className="qform"
        id="qform"
        noValidate
        aria-labelledby={labelledBy}
        data-dir={state.dir === 0 ? undefined : state.dir}
        onSubmit={form.submit}
      >
        <StepsBar step={state.step} copy={copy.quote} />
        <QuoteSteps form={form} lang={lang} copy={copy} />
        <FormNav
          step={state.step}
          copy={copy.quote}
          status={quoteStatus(state, copy)}
          sending={state.sending}
          retry={state.apiError !== undefined}
          ready={form.ready}
          onBack={() => dispatch({ type: 'go', step: state.step === 3 ? 2 : 1, focus: true })}
        />
        {/* Informacja pod przyciskiem wysyłki; ukryta poza krokiem kontaktowym, ale w HTML od razu. */}
        <PrivacyNote
          hidden={state.step !== 3}
          text={copy.quote.privacyNote}
          linkText={copy.privacyLink}
          linkHref={privacyHref}
        />
      </form>
      <Ticket state={state} lang={lang} copy={copy.quote.ticket} />
    </>
  );
}
