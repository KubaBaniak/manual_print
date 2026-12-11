// Szybki kontakt: natywny <dialog> otwierany z każdego elementu `[data-quick]` (montowany na żądanie przez quick-contact-loader).
// Markup i klasy 1:1 z makiety wariantu 6 (.qc*); bez JS `[data-quick]` to zwykły link do strony kontaktu.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

import { Honeypot } from '@/components/islands/parts/Honeypot';
import { PrivacyNote } from '@/components/islands/parts/PrivacyNote';
import { TurnstileBox } from '@/components/islands/parts/TurnstileBox';
import { useTurnstile } from '@/components/islands/parts/use-turnstile';
import { ContactFields } from '@/components/islands/quick-contact/ContactFields';
import type { QuickContactCopy } from '@/components/islands/quick-contact/copy';
import { statusText } from '@/components/islands/quick-contact/status-text';
import { useContactForm, type ContactForm } from '@/components/islands/quick-contact/use-contact-form';
import { useDialogOpener } from '@/components/islands/quick-contact/use-dialog-opener';
import type { Lang } from '@/i18n/routes';
import { formatMessage } from '@/lib/forms/client/format';

export interface QuickContactProps {
  lang: Lang;
  siteKey: string;
  copy: QuickContactCopy;
  privacyHref: string;
  /** Odnośnik do dokładnej wyceny (sekcja #wycena na stronie głównej). */
  quoteHref: string;
  /** Wołane po podpięciu nasłuchiwania `[data-quick]` (ręczny montaż z loadera). */
  onReady?: () => void;
}

interface HeadProps {
  copy: QuickContactCopy;
  sent: boolean;
  close: () => void;
}

/** Nagłówek okna; po wysłaniu zamiast zachęty („Napisz, a oddzwonimy”) potwierdzenie wysyłki. */
function Head({ copy, sent, close }: HeadProps): ReactNode {
  return (
    <div className="qc-head">
      <div>
        <p className="eyebrow">
          <i style={{ background: 'var(--color-magenta)' }} />
          {copy.eyebrow}
        </p>
        <h2 id="qc-t" className="qc-title">
          {sent ? copy.quick.sentTitle : copy.quick.title}
        </h2>
      </div>
      <button className="qc-x" type="button" aria-label={copy.quick.close} onClick={close}>
        ✕
      </button>
    </div>
  );
}

function Foot({ copy, form, privacyHref, quoteHref, close }: FootProps): ReactNode {
  const { quick } = copy;
  return (
    <div className="qc-foot">
      <a className="link-arrow" href={quoteHref} onClick={close}>
        {quick.toQuote}
      </a>
      {form.status !== 'sent' && (
        <>
          <button className="btn" type="submit" id="qc-send" disabled={form.status === 'sending'}>
            {submitLabel(form, quick)}
            <span className="arr" aria-hidden="true">
              →
            </span>
            <span className="marks" aria-hidden="true" />
          </button>
          <PrivacyNote text={quick.privacyNote} linkText={copy.privacyLink} linkHref={privacyHref} />
        </>
      )}
    </div>
  );
}

function submitLabel(form: ContactForm, quick: QuickContactCopy['quick']): string {
  if (form.status === 'sending') return quick.sending;
  return form.apiError ? quick.retry : quick.send;
}

interface FootProps {
  copy: QuickContactCopy;
  form: ContactForm;
  privacyHref: string;
  quoteHref: string;
  close: () => void;
}

interface SentNoteProps {
  copy: QuickContactCopy;
  mail: string;
  noteRef: RefObject<HTMLDivElement | null>;
}

function SentNote({ copy, mail, noteRef }: SentNoteProps): ReactNode {
  return (
    <div ref={noteRef} className="qc-sent" tabIndex={-1} role="status">
      <p>
        {/* Tytuł jest już w nagłówku okna; tu tylko dla czytników ekranu, bo fokus trafia na ten komunikat. */}
        <span className="sr-only">{copy.quick.sentTitle}. </span>
        {formatMessage(copy.quick.sentText, { mail })}
      </p>
    </div>
  );
}

function useFocusWhen(active: boolean): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (active) ref.current?.focus();
  }, [active]);
  return ref;
}

export function QuickContact({
  lang,
  siteKey,
  copy,
  privacyHref,
  quoteHref,
  onReady,
}: QuickContactProps): ReactNode {
  const [activated, setActivated] = useState(false);
  const turnstile = useTurnstile({ siteKey, language: lang, enabled: activated });
  const form = useContactForm(lang, turnstile);
  const { dialogRef, close } = useDialogOpener(() => {
    setActivated(true);
    form.prepare();
  }, onReady);
  const sent = form.status === 'sent';
  const sentRef = useFocusWhen(sent);

  return (
    <dialog
      ref={dialogRef}
      className="qc"
      id="szybki-kontakt"
      aria-labelledby="qc-t"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <form className="qc-in" id="qc-form" method="dialog" noValidate onSubmit={form.submit}>
        <Head copy={copy} sent={sent} close={close} />
        <div hidden={sent}>
          <p className="qc-intro">{copy.intro}</p>
          <ContactFields copy={copy} form={form} />
          <Honeypot />
          <TurnstileBox containerRef={turnstile.containerRef} label={copy.turnstileLabel} />
          <p
            className="mono qc-status"
            id="qc-status"
            role="status"
            data-state={form.apiError || Object.keys(form.errors).length > 0 ? 'error' : undefined}
          >
            {statusText(form, copy)}
          </p>
        </div>
        {sent && <SentNote copy={copy} mail={form.sentMail} noteRef={sentRef} />}
        <Foot copy={copy} form={form} privacyHref={privacyHref} quoteHref={quoteHref} close={close} />
      </form>
    </dialog>
  );
}
