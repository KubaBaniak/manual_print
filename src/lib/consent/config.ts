import type CookieConsent from 'vanilla-cookieconsent';

import type { Lang } from '@/i18n/routes';

import { updateConsent } from './consent-mode';
import { deTranslation } from './translations-de';
import { enTranslation } from './translations-en';
import { plTranslation } from './translations-pl';

export interface ConsentConfigOptions {
  privacyUrls: Record<Lang, string>;
}

/** Konfiguracja CMP: kategorie, wygląd, trzy języki i połączenie z Consent Mode. */
export function buildConsentConfig(options: ConsentConfigOptions): CookieConsent.CookieConsentConfig {
  const { privacyUrls } = options;
  return {
    revision: 1,
    mode: 'opt-in',
    cookie: { name: 'cc_cookie', expiresAfterDays: 182 },
    categories: {
      necessary: { enabled: true, readOnly: true },
      // autoClear usuwa cookies Google po wycofaniu zgody (sam Consent Mode tylko blokuje nowe zapisy).
      analytics: { autoClear: { cookies: [{ name: /^_ga/ }, { name: '_gid' }] } },
      marketing: { autoClear: { cookies: [{ name: /^_gcl/ }] } },
      // Treści zewnętrzne (osadzona mapa Google). Nie jest tagiem Google, więc nie trafia do Consent Mode.
      external: {},
    },
    language: {
      default: 'pl',
      autoDetect: 'document',
      translations: {
        pl: plTranslation(privacyUrls.pl),
        en: enTranslation(privacyUrls.en),
        de: deTranslation(privacyUrls.de),
      },
    },
    guiOptions: {
      consentModal: {
        layout: 'box',
        position: 'bottom left',
        equalWeightButtons: true,
        flipButtons: false,
      },
      preferencesModal: {
        layout: 'box',
        equalWeightButtons: true,
        flipButtons: false,
      },
    },
    // onConsent odpala się przy pierwszym wyborze i przy każdym wczytaniu strony z zapisaną zgodą.
    onConsent: updateConsent,
    onChange: updateConsent,
  };
}
