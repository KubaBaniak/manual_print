// Słownik tras: slugi stron o stałej strukturze są w kodzie, nie w CMS (żeby edycja treści nie zepsuła adresu).
// Slugi usług, artykułów i ofert pracy pochodzą z nazw plików w src/content/.
// Mapa starych adresów: public/_redirects i docs/plan/mapa-przekierowan.md.

export const LANGS = ['pl', 'en', 'de'] as const;
export type Lang = (typeof LANGS)[number];
const DEFAULT_LANG: Lang = 'pl';

/** Atrybut <html lang>: te same kody co w hreflang. */
export const HTML_LANG: Record<Lang, string> = { pl: 'pl', en: 'en', de: 'de' };
/** og:locale wymaga formy język_KRAJ. */
export const OG_LOCALE: Record<Lang, string> = { pl: 'pl_PL', en: 'en_GB', de: 'de_DE' };

export type PageKey =
  'home' | 'offer' | 'filePrep' | 'portfolio' | 'faq' | 'about' | 'careers' | 'guide' | 'contact' | 'privacy';

/** Brak klucza języka = strona nie istnieje w tym języku (np. kariera tylko PL). */
export const ROUTES: Record<PageKey, Partial<Record<Lang, string>>> = {
  home: { pl: '', en: '', de: '' },
  offer: { pl: 'oferta', en: 'offer', de: 'angebot' },
  filePrep: { pl: 'przygotowanie-plikow', en: 'file-preparation', de: 'druckdaten' },
  portfolio: { pl: 'realizacje', en: 'portfolio', de: 'referenzen' },
  faq: { pl: 'faq', en: 'faq', de: 'faq' },
  about: { pl: 'o-nas', en: 'about', de: 'ueber-uns' },
  careers: { pl: 'kariera' },
  guide: { pl: 'poradnik', en: 'guide', de: 'ratgeber' },
  contact: { pl: 'kontakt', en: 'contact', de: 'kontakt' },
  privacy: { pl: 'polityka-prywatnosci', en: 'privacy-policy', de: 'datenschutz' },
};

/** Język z adresu strony (pierwszy segment „en”/„de”, inaczej PL), np. dla komponentów bez propsa `lang`. */
export function langFromPath(pathname: string): Lang {
  const first = pathname.split('/').find(Boolean);
  return LANGS.find((lang) => lang !== DEFAULT_LANG && lang === first) ?? DEFAULT_LANG;
}

export function hasPage(lang: Lang, key: PageKey): boolean {
  return ROUTES[key][lang] !== undefined;
}

/** Ścieżka bez wiodącego i końcowego ukośnika (do getStaticPaths), np. „en/offer/cmr-forms”. */
export function pathOf(lang: Lang, key: PageKey, ...rest: string[]): string {
  const seg = ROUTES[key][lang];
  if (seg === undefined) throw new Error(`Strona „${key}” nie istnieje w języku ${lang}`);
  return [lang === DEFAULT_LANG ? '' : lang, seg, ...rest].filter(Boolean).join('/');
}

/** Pełny adres względny z ukośnikami (trailingSlash: 'always'), np. „/en/offer/”. */
export function url(lang: Lang, key: PageKey, ...rest: string[]): string {
  const p = pathOf(lang, key, ...rest);
  return p ? `/${p}/` : '/';
}
