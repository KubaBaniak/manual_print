import { loadGtm } from './gtm';

interface ConsentEventDetail {
  cookie?: { categories?: string[] };
}

/** GTM jest potrzebny tylko wtedy, gdy użytkownik zgodził się na analitykę lub marketing. */
export function shouldLoadGtm(categories: readonly string[]): boolean {
  return categories.includes('analytics') || categories.includes('marketing');
}

/** Odkłada zadanie do chwili bezczynności przeglądarki, żeby nie blokować głównego wątku. */
function scheduleIdle(task: () => void): void {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(task, { timeout: 2000 });
    return;
  }
  window.setTimeout(task, 200);
}

/**
 * Ładuje GTM dopiero po zgodzie na analitykę lub marketing, najwyżej raz.
 * Nasłuchuje zdarzeń biblioteki cookieconsent: `cc:onConsent` (pierwszy wybór i każde wczytanie strony
 * z zapisaną zgodą) oraz `cc:onChange`. Wywołaj przed `CookieConsent.run()`.
 */
export function watchConsentForGtm(containerId: string): void {
  let started = false;
  function handle(event: Event): void {
    const categories = (event as CustomEvent<ConsentEventDetail>).detail?.cookie?.categories ?? [];
    if (started || !shouldLoadGtm(categories)) return;
    started = true;
    scheduleIdle(() => loadGtm(containerId));
  }
  window.addEventListener('cc:onConsent', handle);
  window.addEventListener('cc:onChange', handle);
}
