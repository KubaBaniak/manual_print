// Zdarzenia konwersji dla GTM. Typ `window.dataLayer` deklaruje globalnie `@/lib/consent/consent-mode`.

/**
 * Zgłasza udane wysłanie formularza. No-op, gdy `dataLayer` nie istnieje
 * (CMP/GTM wyłączone) — bez zgody nie tworzymy kolejki ani nie wysyłamy zdarzeń.
 * Wpis zawiera tylko nazwę zdarzenia i rodzaj formularza, nigdy dane osobowe.
 */
export function trackFormSubmit(form: 'quote' | 'quick_contact'): void {
  window.dataLayer?.push({ event: 'form_submit', form });
}
