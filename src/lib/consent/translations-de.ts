// do przeglądu
import type { ConsentTranslation } from './types';

/** Teksty banera i okna preferencji po niemiecku (tłumaczenie AI, do przeglądu). */
export function deTranslation(privacyUrl: string): ConsentTranslation {
  return {
    consentModal: {
      title: 'Cookies auf dieser Website',
      description:
        `Wir verwenden notwendige Cookies, damit die Website funktioniert, und mit Ihrer Einwilligung ` +
        `auch Analyse- und Marketing-Cookies. Details stehen in der ` +
        `<a href="${privacyUrl}">Datenschutzerklärung</a>.`,
      acceptAllBtn: 'Alle akzeptieren',
      acceptNecessaryBtn: 'Optionale ablehnen',
      showPreferencesBtn: 'Einstellungen',
      closeIconLabel: 'Schließen',
    },
    preferencesModal: {
      title: 'Cookie-Einstellungen',
      acceptAllBtn: 'Alle akzeptieren',
      acceptNecessaryBtn: 'Optionale ablehnen',
      savePreferencesBtn: 'Auswahl speichern',
      closeIconLabel: 'Schließen',
      sections: [
        {
          title: 'Notwendig',
          description:
            'Speichern Ihrer Einwilligung und Sicherheit der Formulare (Cloudflare Turnstile). ' +
            'Diese Cookies sind immer aktiv.',
          linkedCategory: 'necessary',
        },
        {
          title: 'Analyse',
          description:
            'Besuchsstatistiken und Google Analytics. Sie helfen uns zu verstehen, wie Sie die Website nutzen.',
          linkedCategory: 'analytics',
        },
        {
          title: 'Marketing',
          description: 'Werbemessung und Google Ads. Sie helfen, Werbung auf Zielgruppen abzustimmen.',
          linkedCategory: 'marketing',
        },
        {
          title: 'Externe Inhalte',
          description:
            'Die eingebettete Google-Karte auf der Kontaktseite. Google kann Cookies speichern ' +
            'und Daten verarbeiten, einschließlich Ihrer IP-Adresse.',
          linkedCategory: 'external',
        },
      ],
    },
  };
}
