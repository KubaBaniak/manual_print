import type { ConsentTranslation } from './types';

/** Teksty banera i okna preferencji po polsku. Link do polityki prywatności przychodzi z Astro. */
export function plTranslation(privacyUrl: string): ConsentTranslation {
  return {
    consentModal: {
      title: 'Cookies na tej stronie',
      description:
        `Używamy niezbędnych plików cookies, żeby strona działała, a po Twojej zgodzie także ` +
        `analitycznych i marketingowych. Szczegóły opisuje ` +
        `<a href="${privacyUrl}">polityka prywatności</a>.`,
      acceptAllBtn: 'Akceptuję wszystkie',
      acceptNecessaryBtn: 'Odrzucam nieobowiązkowe',
      showPreferencesBtn: 'Ustawienia',
      closeIconLabel: 'Zamknij',
    },
    preferencesModal: {
      title: 'Ustawienia plików cookie',
      acceptAllBtn: 'Akceptuję wszystkie',
      acceptNecessaryBtn: 'Odrzucam nieobowiązkowe',
      savePreferencesBtn: 'Zapisz wybór',
      closeIconLabel: 'Zamknij',
      sections: [
        {
          title: 'Niezbędne',
          description:
            'Zapamiętanie Twojego wyboru zgody oraz bezpieczeństwo formularzy (Cloudflare Turnstile). ' +
            'Te pliki są zawsze aktywne.',
          linkedCategory: 'necessary',
        },
        {
          title: 'Analityczne',
          description:
            'Statystyki odwiedzin i Google Analytics. Pomagają nam zrozumieć, jak korzystasz ze strony.',
          linkedCategory: 'analytics',
        },
        {
          title: 'Marketingowe',
          description: 'Pomiar reklam i Google Ads. Pozwalają dopasować reklamy do odbiorców.',
          linkedCategory: 'marketing',
        },
        {
          title: 'Treści zewnętrzne',
          description:
            'Osadzona mapa Google na stronie Kontakt. Google może zapisywać pliki cookie ' +
            'i przetwarzać dane, w tym adres IP.',
          linkedCategory: 'external',
        },
      ],
    },
  };
}
