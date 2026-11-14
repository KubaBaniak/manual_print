// Rejestr wszystkich stron: z niego src/pages/[...path].astro generuje adresy,
// a layout bierze wersje językowe (przełącznik języka, hreflang).
import { getCollection, type CollectionEntry } from 'astro:content';

import { LANGS, ROUTES, pathOf, url, type Lang, type PageKey } from '@/i18n/routes';
import { langOf, slugOf } from '@/lib/content/ids';
import { getJobOffers } from '@/lib/content/queries';

export type Alternates = Partial<Record<Lang, string>>;

interface PageBase {
  lang: Lang;
  path: string;
  alternates: Alternates;
}

export type PageDef =
  | (PageBase & { view: 'fixed'; key: PageKey })
  | (PageBase & { view: 'service'; entry: CollectionEntry<'uslugi'> })
  | (PageBase & { view: 'article'; entry: CollectionEntry<'poradnik'> })
  | (PageBase & { view: 'jobOffer'; entry: CollectionEntry<'ofertyPracy'> });

type TranslatedEntry = { id: string; data: { klucz: string } };

/** Language versions of entries linked by the same translation key. */
function alternatesByKey(all: TranslatedEntry[], entry: TranslatedEntry, parent: PageKey): Alternates {
  const siblings = all.filter((other) => other.data.klucz === entry.data.klucz);
  return Object.fromEntries(
    siblings.map((other) => [langOf(other.id), url(langOf(other.id), parent, slugOf(other.id))]),
  );
}

/** Fixed-structure pages. The guide exists only in languages that have articles. */
function fixedPages(langsWithArticles: Set<Lang>): PageDef[] {
  return (Object.keys(ROUTES) as PageKey[]).flatMap((key) => {
    const langs = LANGS.filter(
      (lang) => ROUTES[key][lang] !== undefined && (key !== 'guide' || langsWithArticles.has(lang)),
    );
    const alternates: Alternates = Object.fromEntries(langs.map((lang) => [lang, url(lang, key)]));
    return langs.map((lang) => ({ view: 'fixed' as const, key, lang, path: pathOf(lang, key), alternates }));
  });
}

function translatedPages<E extends TranslatedEntry>(entries: E[], parent: PageKey) {
  return entries.map((entry) => {
    const lang = langOf(entry.id);
    const path = pathOf(lang, parent, slugOf(entry.id));
    return { entry, lang, path, alternates: alternatesByKey(entries, entry, parent) };
  });
}

export async function buildPages(): Promise<PageDef[]> {
  const services = await getCollection('uslugi');
  const articles = await getCollection('poradnik', (entry) => !entry.data.szkic);
  const jobOffers = await getJobOffers();

  return [
    ...fixedPages(new Set(articles.map((article) => langOf(article.id)))),
    ...translatedPages(services, 'offer').map((page) => ({ ...page, view: 'service' as const })),
    ...translatedPages(articles, 'guide').map((page) => ({ ...page, view: 'article' as const })),
    ...jobOffers.map((entry) => {
      const path = pathOf('pl', 'careers', entry.id);
      return { view: 'jobOffer' as const, entry, lang: 'pl' as const, path, alternates: { pl: `/${path}/` } };
    }),
  ];
}
