// Teksty interfejsu (menu, przyciski, etykiety). Treści stron są w src/content/ (Keystatic).
import type { LocalizedText } from '@/cms/schemas/fields';
import type { Lang } from '@/i18n/routes';

import { de } from './de';
import { en } from './en';
import { pl, type Dictionary } from './pl';

const DICTIONARIES: Record<Lang, Dictionary> = { pl, en, de };

export function getUi(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}

/** Short shared-data text { pl, en, de } with PL fallback. */
export function localize(value: LocalizedText | undefined, lang: Lang): string {
  if (!value) return '';
  return (lang !== 'pl' && value[lang]) || value.pl;
}
