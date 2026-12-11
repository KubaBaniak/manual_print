// do przeglądu
import type { ConsentTranslation } from './types';

/** Teksty banera i okna preferencji po angielsku (tłumaczenie AI, do przeglądu). */
export function enTranslation(privacyUrl: string): ConsentTranslation {
  return {
    consentModal: {
      title: 'Cookies on this site',
      description:
        `We use necessary cookies to make the site work and, with your consent, analytics and ` +
        `marketing cookies too. See the ` +
        `<a href="${privacyUrl}">privacy policy</a> for details.`,
      acceptAllBtn: 'Accept all',
      acceptNecessaryBtn: 'Reject optional',
      showPreferencesBtn: 'Settings',
      closeIconLabel: 'Close',
    },
    preferencesModal: {
      title: 'Cookie settings',
      acceptAllBtn: 'Accept all',
      acceptNecessaryBtn: 'Reject optional',
      savePreferencesBtn: 'Save choices',
      closeIconLabel: 'Close',
      sections: [
        {
          title: 'Necessary',
          description:
            'Remembering your consent choice and keeping the forms secure (Cloudflare Turnstile). ' +
            'These cookies are always active.',
          linkedCategory: 'necessary',
        },
        {
          title: 'Analytics',
          description: 'Visit statistics and Google Analytics. They help us understand how you use the site.',
          linkedCategory: 'analytics',
        },
        {
          title: 'Marketing',
          description: 'Ad measurement and Google Ads. They help us match ads to audiences.',
          linkedCategory: 'marketing',
        },
        {
          title: 'External content',
          description:
            'The embedded Google map on the Contact page. Google may store cookies ' +
            'and process data, including your IP address.',
          linkedCategory: 'external',
        },
      ],
    },
  };
}
