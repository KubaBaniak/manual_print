// Karta zlecenia (zadanie 3.12) renderowana portalem w `[data-quote-ticket-slot]` w bocznej kolumnie
// sekcji (tam też są dane kontaktowe z Astro). Portal powstaje dopiero po montażu: bez JS karty nie ma.
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import type { QuoteFormCopy } from '@/components/islands/quote/copy';
import type { QuoteState } from '@/components/islands/quote/quote-state';
import { ticketRows, ticketWarnings } from '@/components/islands/quote/ticket-rows';
import { useIsClient } from '@/components/islands/quote/use-client';
import type { Lang } from '@/i18n/routes';

interface TicketProps {
  state: Pick<QuoteState, 'step' | 'produkt' | 'spec' | 'values' | 'file' | 'changed'>;
  lang: Lang;
  copy: QuoteFormCopy['quote']['ticket'];
}

const SLOT = '[data-quote-ticket-slot]';

function TicketCard({ state, lang, copy }: TicketProps): ReactNode {
  const rows = ticketRows({
    produkt: state.produkt,
    spec: state.spec,
    termin: state.values.termin,
    fileName: state.file?.name,
    lang,
    copy,
  });
  const warnings = ticketWarnings(state.produkt, state.spec, copy);
  const changed = state.changed;
  const status = state.step === 4 ? copy.sent : copy.draft;
  return (
    <div className="ticket">
      <h3>
        {copy.label} <small>{status}</small>
      </h3>
      {rows.map((row) => {
        const flash = changed?.id === row.id;
        // Nowy klucz po zmianie montuje wiersz od nowa, więc animacja błysku startuje za każdym razem.
        return (
          <div key={flash ? `${row.id}-${changed.n}` : row.id} className={flash ? 'row flash' : 'row'}>
            <span>{row.label}</span>
            <span>{row.value}</span>
          </div>
        );
      })}
      <p className="need">{warnings.length > 0 ? `⚠ ${warnings.join(' ')}` : copy.need}</p>
    </div>
  );
}

export function Ticket(props: TicketProps): ReactNode {
  const slot = useIsClient() ? document.querySelector(SLOT) : null;
  return slot ? createPortal(<TicketCard {...props} />, slot) : null;
}
