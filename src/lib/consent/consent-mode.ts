import CookieConsent from 'vanilla-cookieconsent';

type ConsentValue = 'granted' | 'denied';

interface AcceptedConsent {
  analytics: boolean;
  marketing: boolean;
}

interface ConsentModeState {
  analytics_storage: ConsentValue;
  ad_storage: ConsentValue;
  ad_user_data: ConsentValue;
  ad_personalization: ConsentValue;
  security_storage: 'granted';
}

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function consentValue(granted: boolean): ConsentValue {
  return granted ? 'granted' : 'denied';
}

/** Czyste mapowanie kategorii CMP na parametry Google Consent Mode v2. */
export function buildConsentState(accepted: AcceptedConsent): ConsentModeState {
  return {
    analytics_storage: consentValue(accepted.analytics),
    ad_storage: consentValue(accepted.marketing),
    ad_user_data: consentValue(accepted.marketing),
    ad_personalization: consentValue(accepted.marketing),
    security_storage: 'granted',
  };
}

/** Przekazuje aktualny wybór użytkownika do Google Consent Mode i GTM. */
export function updateConsent(): void {
  const state = buildConsentState({
    analytics: CookieConsent.acceptedCategory('analytics'),
    marketing: CookieConsent.acceptedCategory('marketing'),
  });
  // gtag definiuje inline skrypt z <head> (jako obiekt Arguments); bez niego nie ma co kolejkować.
  window.gtag?.('consent', 'update', state);
  const dataLayer = window.dataLayer ?? [];
  window.dataLayer = dataLayer;
  dataLayer.push({ event: 'cookie_consent_update' });
}
