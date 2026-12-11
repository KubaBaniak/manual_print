// Data ostatniej zmiany strony do sitemap.xml (<lastmod>): data ostatniego commita pliku treści stojącego za stroną.
// Moduł jest ładowany z astro.config.mjs (przed aliasem `@/`), więc importuje trasy względnie.
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';

// eslint-disable-next-line no-restricted-imports -- config Astro nie zna aliasu `@/`
import { LANGS, ROUTES, type Lang, type PageKey } from '../../i18n/routes';

const CONTENT = 'src/content';

interface Ctx {
  lang: Lang;
  slug: string | undefined;
}

const COMPANY_FILE = `${CONTENT}/global/firma.yaml`;

/** Wspólne dane widoczne na stronie głównej (papiery, realizacje, historia, maszyny, certyfikat). */
const SHARED = ['papiery', 'realizacje', 'historia', 'maszyny', 'certyfikaty'].map(
  (dir) => `${CONTENT}/${dir}`,
);

/** Słownik UI języka (tytuły SEO części stron, nagłówki). */
function ui(lang: Lang): string {
  return `src/i18n/ui/${lang}.ts`;
}

function page(lang: Lang, name: string): string {
  return `${CONTENT}/strony/${lang}/${name}`;
}

/** Pliki treści strony w danym języku; `slug` to trzeci segment adresu (usługa, artykuł, oferta pracy). */
const SOURCES: Record<PageKey, (ctx: Ctx) => string[]> = {
  home: ({ lang }) => [page(lang, 'home.yaml'), ...SHARED, `${CONTENT}/uslugi/${lang}`, COMPANY_FILE],
  offer: ({ lang, slug }) =>
    slug
      ? [`${CONTENT}/uslugi/${lang}/${slug}.mdoc`]
      : [page(lang, 'oferta.mdoc'), `${CONTENT}/uslugi/${lang}`],
  filePrep: ({ lang }) => [page(lang, 'przygotowanie-plikow.mdoc')],
  portfolio: ({ lang }) => [`${CONTENT}/realizacje`, page(lang, 'home.yaml'), ui(lang)],
  faq: ({ lang }) => [`${CONTENT}/uslugi/${lang}`, ui(lang), `src/i18n/ui/sub-offer-${lang}.ts`],
  about: ({ lang }) => [page(lang, 'o-nas.mdoc'), page(lang, 'home.yaml'), ...SHARED, COMPANY_FILE, ui(lang)],
  careers: ({ lang, slug }) =>
    slug ? [`${CONTENT}/oferty-pracy/${slug}.mdoc`] : [page(lang, 'kariera.yaml'), `${CONTENT}/oferty-pracy`],
  guide: ({ lang, slug }) =>
    slug ? [`${CONTENT}/poradnik/${lang}/${slug}.mdoc`] : [`${CONTENT}/poradnik/${lang}`],
  contact: ({ lang }) => [page(lang, 'kontakt.yaml'), page(lang, 'home.yaml'), COMPANY_FILE],
  privacy: ({ lang }) => [page(lang, 'polityka-prywatnosci.mdoc')],
};

/** Pliki treści, od których zależy strona o danym adresie (np. „/en/offer/cmr-forms/”); undefined dla nieznanych adresów. */
export function contentSources(pathname: string): string[] | undefined {
  const segments = pathname.split('/').filter(Boolean);
  const lang = LANGS.find((candidate) => candidate !== 'pl' && candidate === segments[0]) ?? 'pl';
  const rest = lang === 'pl' ? segments : segments.slice(1);
  const keys = Object.keys(ROUTES) as PageKey[];
  const key = keys.find((candidate) => ROUTES[candidate][lang] === (rest[0] ?? ''));
  if (!key || rest.length > 2) return undefined;
  return SOURCES[key]({ lang, slug: rest[1] });
}

/** Najnowszy czas modyfikacji plików (zapas, gdy pliku nie ma jeszcze w historii gita). */
function latestMtime(paths: string[]): string | undefined {
  const times = paths.filter((path) => existsSync(path)).map((path) => statSync(path).mtimeMs);
  return times.length > 0 ? new Date(Math.max(...times)).toISOString() : undefined;
}

function gitDate(paths: string[]): string | undefined {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...paths], { encoding: 'utf8' });
    return out.trim() || undefined;
  } catch {
    return undefined;
  }
}

const cache = new Map<string, string | undefined>();

/** Data ostatniej zmiany treści strony (ISO 8601) albo undefined, gdy nie da się jej ustalić. */
export function lastModified(pathname: string): string | undefined {
  const sources = contentSources(pathname);
  if (!sources) return undefined;
  const cacheKey = sources.join('|');
  if (!cache.has(cacheKey)) cache.set(cacheKey, gitDate(sources) ?? latestMtime(sources));
  return cache.get(cacheKey);
}
