// Dane strukturalne schema.org (JSON-LD).
import type { CollectionEntry } from 'astro:content';

import type { Company } from '@/lib/content/queries';

const SITE = 'https://www.manualprint.pl';

type JsonLd = Record<string, unknown>;

function postalAddress(address: { ulica: string; kodMiasto: string }): JsonLd {
  const match = /^(\d{2}-\d{3})\s+(.+)$/.exec(address.kodMiasto);
  return {
    '@type': 'PostalAddress',
    streetAddress: address.ulica.replace(/^ul\.\s*/, ''),
    postalCode: match?.[1] ?? '',
    addressLocality: match?.[2] ?? address.kodMiasto,
    addressCountry: 'PL',
  };
}

export function localBusiness(company: Company): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE}/#firma`,
    name: company.nazwaKrotka,
    legalName: company.nazwaPelna,
    url: SITE,
    email: company.email,
    telephone: company.telefony[0]?.numer,
    address: postalAddress(company.drukarnia),
    vatID: company.nip ? `PL${company.nip}` : undefined,
    taxID: company.nip || undefined,
    foundingDate: '1902',
    sameAs: [company.facebook, company.youtube].filter(Boolean),
    hasMap: company.mapaUrl ?? undefined,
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
    // TODO: datePosted (wymagane przez Google) — dodać pole w CMS, gdy pojawią się linki do ogłoszeń.
    employmentType: EMPLOYMENT_TYPE[data.wymiar],
    hiringOrganization: { '@type': 'Organization', name: company.nazwaPelna, sameAs: SITE },
    jobLocation: { '@type': 'Place', address: postalAddress(company.drukarnia) },
  };
}
