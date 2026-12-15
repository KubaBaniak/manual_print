// Dane strukturalne schema.org (JSON-LD).
import type { CollectionEntry } from 'astro:content';

import { url, type Lang, type PageKey } from '@/i18n/routes';
import { getUi } from '@/i18n/ui';
import type { Company } from '@/lib/content/queries';
import { streetName } from '@/lib/format';

const SITE = 'https://www.manualprint.pl';

type JsonLd = Record<string, unknown>;

function postalAddress(address: { ulica: string; kodMiasto: string }): JsonLd {
  const match = /^(\d{2}-\d{3})\s+(.+)$/.exec(address.kodMiasto);
  return {
    '@type': 'PostalAddress',
    streetAddress: streetName(address.ulica),
    postalCode: match?.[1] ?? '',
    addressLocality: match?.[2] ?? address.kodMiasto,
    addressRegion: 'wielkopolskie',
    addressCountry: 'PL',
  };
}

export interface BusinessImages {
  logo?: string | undefined;
  image?: string | undefined;
}

/** Godziny pracy podane przez klienta (17.11.2026): pon.–pt. 8:00–16:00. Tekst w `godziny` jest tylko do wyświetlania. */
const OPENING_HOURS = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  opens: '08:00',
  closes: '16:00',
};

const GEO = { '@type': 'GeoCoordinates', latitude: 51.9731578, longitude: 17.5045864 };
const MAPS_PROFILE = 'https://maps.google.com/?cid=4476293043413349916';
const AREA_SERVED = [
  { '@type': 'Country', name: 'PL' },
  { '@type': 'Country', name: 'DE' },
  { '@type': 'Place', name: 'European Union' },
];

/** Telefon biura (opis „Biuro”), a gdy go brak, pierwszy numer. */
function officePhone(company: Company): string | undefined {
  const office = company.telefony.find((phone) => phone.opis.pl === 'Biuro') ?? company.telefony[0];
  return office?.numer;
}

function contactPoint(company: Company): JsonLd {
  return {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: officePhone(company),
    email: company.email,
    availableLanguage: ['pl', 'en', 'de'],
  };
}

export function localBusiness(company: Company, images: BusinessImages = {}): JsonLd {
  const phones = company.telefony.map((phone) => phone.numer);
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE}/#firma`,
    name: company.nazwaKrotka,
    legalName: company.nazwaPelna,
    url: SITE,
    email: company.email,
    telephone: phones.length > 1 ? phones : phones[0],
    logo: images.logo,
    image: images.image ?? images.logo,
    address: postalAddress(company.drukarnia),
    geo: GEO,
    areaServed: AREA_SERVED,
    contactPoint: contactPoint(company),
    vatID: company.nip ? `PL${company.nip}` : undefined,
    taxID: company.nip || undefined,
    foundingDate: '1902',
    sameAs: [company.facebook, company.youtube, MAPS_PROFILE].filter(Boolean),
    hasMap: company.mapaUrl ?? undefined,
    openingHoursSpecification: OPENING_HOURS,
  };
}

export function faqPage(items: { pytanie: string; odpowiedz: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.pytanie,
      acceptedAnswer: { '@type': 'Answer', text: item.odpowiedz },
    })),
  };
}

export function breadcrumbs(site: URL, items: [name: string, path: string][]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: new URL(path, site).href,
    })),
  };
}

export interface TrailLdInput {
  site: URL;
  lang: Lang;
  /** Bieżąca strona: ta sama nazwa co w H1 i adres z `Astro.url.pathname`. */
  current: [name: string, href: string];
  /** Strony nadrzędne między główną a bieżącą (kolejność jak w okruszkach); etykiety i adresy z `ui.nav`/`url()`. */
  parents?: Exclude<PageKey, 'home'>[];
}

/** BreadcrumbList 1:1 z widocznymi okruszkami PageHeader: strona główna dokładana automatycznie. */
export function trailJsonLd({ site, lang, current, parents = [] }: TrailLdInput): JsonLd {
  const ui = getUi(lang);
  const trail: [string, string][] = [
    [ui.nav.home, url(lang, 'home')],
    ...parents.map((key): [string, string] => [ui.nav[key], url(lang, key)]),
    current,
  ];
  return breadcrumbs(site, trail);
}

export interface ArticleLdInput {
  title: string;
  description?: string | undefined;
  datePublished: Date;
  url: string;
  lang: string;
  image?: string | undefined;
}

const ORGANIZATION = { '@type': 'Organization', name: 'Manual Print', url: SITE };

/** Artykuł poradnika; autorem i wydawcą jest firma. */
export function article(input: ArticleLdInput): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description || undefined,
    datePublished: input.datePublished.toISOString(),
    inLanguage: input.lang,
    image: input.image,
    mainEntityOfPage: input.url,
    author: ORGANIZATION,
    publisher: ORGANIZATION,
  };
}

const EMPLOYMENT_TYPE = { pelny: 'FULL_TIME', czesc: 'PART_TIME', zmianowa: 'FULL_TIME' } as const;

export function jobPosting(entry: CollectionEntry<'ofertyPracy'>, company: Company): JsonLd {
  const { data } = entry;
  const description = [...data.obowiazki, ...data.wymagania, ...data.oferujemy].map(
    (line) => `<p>${line}</p>`,
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: data.stanowisko,
    description: description.join(''),
    datePosted: data.dataPublikacji.toISOString().slice(0, 10),
    employmentType: EMPLOYMENT_TYPE[data.wymiar],
    directApply: true,
    hiringOrganization: { '@type': 'Organization', name: company.nazwaPelna, sameAs: SITE },
    jobLocation: { '@type': 'Place', address: postalAddress(company.drukarnia) },
  };
}
