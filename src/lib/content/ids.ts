import type { Lang } from '@/i18n/routes';

/** „pl/instrukcje-obslugi” → „instrukcje-obslugi” */
export function slugOf(id: string): string {
  return id.split('/').at(-1) ?? id;
}

/** „pl/instrukcje-obslugi” → „pl” */
export function langOf(id: string): Lang {
  return id.split('/')[0] as Lang;
}

export function byOrder<T extends { data: { kolejnosc: number } }>(a: T, b: T): number {
  return a.data.kolejnosc - b.data.kolejnosc;
}
