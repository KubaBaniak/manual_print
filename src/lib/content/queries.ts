// Zapytania do kolekcji treści używane przez widoki.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

import type { Lang } from '@/i18n/routes';
import { isExpired } from '@/lib/hero/iso-badge';

import { byOrder, langOf } from './ids';

export type Company = CollectionEntry<'firma'>['data'];

export async function getCompany(): Promise<Company | undefined> {
  return (await getEntry('firma', 'firma'))?.data;
}

export async function getServices(lang: Lang): Promise<CollectionEntry<'uslugi'>[]> {
  const entries = await getCollection('uslugi', (entry) => langOf(entry.id) === lang);
  return entries.sort(byOrder);
}

export async function getArticles(lang: Lang): Promise<CollectionEntry<'poradnik'>[]> {
  const entries = await getCollection('poradnik', (entry) => langOf(entry.id) === lang && !entry.data.szkic);
  return entries.sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

export async function getJobOffers(): Promise<CollectionEntry<'ofertyPracy'>[]> {
  return getCollection('ofertyPracy', (entry) => entry.data.aktywna);
}

/** Certificates that have not expired yet (they disappear automatically after `waznyDo`). */
export async function getValidCertificates(): Promise<CollectionEntry<'certyfikaty'>[]> {
  const now = new Date();
  return getCollection('certyfikaty', (entry) => !entry.data.waznyDo || entry.data.waznyDo >= now);
}

/** Certyfikat ISO 9001 do plakietki w hero; undefined, gdy brak albo wygasł (data z CMS, bez zgadywania). */
export async function getIsoCertificate(): Promise<CollectionEntry<'certyfikaty'> | undefined> {
  const valid = await getValidCertificates();
  const matching = valid.filter(
    (entry) => /ISO\s*9001/i.test(entry.data.nazwa) && entry.data.waznyDo && !isExpired(entry.data.waznyDo),
  );
  // Gdy pasuje kilka, bierzemy ten z najpóźniejszą datą ważności.
  return matching.sort((a, b) => (b.data.waznyDo?.getTime() ?? 0) - (a.data.waznyDo?.getTime() ?? 0))[0];
}

export async function getPapers(): Promise<CollectionEntry<'papiery'>[]> {
  return (await getCollection('papiery')).sort(byOrder);
}

export async function getMachines(): Promise<CollectionEntry<'maszyny'>[]> {
  return (await getCollection('maszyny')).sort(byOrder);
}

export async function getHistory(): Promise<CollectionEntry<'historia'>[]> {
  return (await getCollection('historia')).sort((a, b) => a.data.rok - b.data.rok);
}

export async function getPortfolio(
  filter?: (entry: CollectionEntry<'realizacje'>) => boolean,
): Promise<CollectionEntry<'realizacje'>[]> {
  return (await getCollection('realizacje', filter)).sort(byOrder);
}
