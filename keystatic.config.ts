// Keystatic CMS (panel: /keystatic w `npm run dev`). Schematy pól: src/cms/keystatic/.
// Odpowiadające schematy odczytu dla Astro: src/cms/schemas/ — przy zmianie pola zmień oba miejsca.
//
// Zasada językowa (docs/plan/model-tresci.md §3):
//  - długie teksty (strony, usługi, artykuły): osobny wpis na każdy język (sufiks _pl / _en / _de),
//  - dane wspólne (papiery, maszyny, historia, realizacje): jeden wpis, krótkie teksty jako { pl, en, de }.
import { config } from '@keystatic/core';

import { certyfikaty, firma, ofertyPracy } from './src/cms/keystatic/company';
import { poradnik, uslugi } from './src/cms/keystatic/localized-collections';
import {
  home,
  kariera,
  kontakt,
  oferta,
  oNas,
  polityka,
  przygotowanie,
} from './src/cms/keystatic/localized-pages';
import { historia, maszyny, papiery, realizacje } from './src/cms/keystatic/shared-collections';

const PAGES = ['home', 'oferta', 'uslugi', 'przygotowanie-plikow', 'o-nas'] as const;
const TAIL = ['kontakt', 'poradnik', 'polityka-prywatnosci'] as const;

export default config({
  // Dev: 'local'. Produkcja (edycja przez klienta): { kind: 'cloud' } albo { kind: 'github', repo: '…' }.
  // Patrz docs/plan/model-tresci.md §6.
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Manual Print' },
    navigation: {
      Firma: ['firma', 'certyfikaty', 'maszyny', 'historia'],
      'Oferta i realizacje': ['papiery', 'realizacje'],
      Polski: [
        ...PAGES.map((key) => `${key}_pl` as const),
        'kariera_pl',
        'ofertyPracy',
        ...TAIL.map((key) => `${key}_pl` as const),
      ],
      English: [
        ...PAGES.map((key) => `${key}_en` as const),
        'kariera_en',
        ...TAIL.map((key) => `${key}_en` as const),
      ],
      Deutsch: [
        ...PAGES.map((key) => `${key}_de` as const),
        'kariera_de',
        ...TAIL.map((key) => `${key}_de` as const),
      ],
    },
  },
  collections: { ...uslugi, ...poradnik, papiery, maszyny, historia, realizacje, certyfikaty, ofertyPracy },
  singletons: { firma, ...home, ...oferta, ...przygotowanie, ...oNas, ...kariera, ...kontakt, ...polityka },
});
