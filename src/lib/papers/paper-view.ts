// Model widoku jednego papieru we wzorniku (makieta wariantu 6, sekcja „Dotknij papieru”).
import type { CollectionEntry } from 'astro:content';

import type { Lang } from '@/i18n/routes';
import { localize } from '@/i18n/ui';

type PaperData = CollectionEntry<'papiery'>['data'];
type Absorbency = PaperData['chlonnosc'];

/** Wygląd podłoża wg rodzaju: klasa tekstury (papers.css) i rozmycie punktu rastra pod lupą w px. */
interface Look {
  texture: string;
  blur: number;
}

const LOOKS: Record<string, Look> = {
  offsetowy: { texture: 'tex-offset', blur: 0.9 },
  'offsetowy-okladkowy': { texture: 'tex-offset-h', blur: 0.8 },
  'kreda-mat': { texture: 'tex-silk', blur: 0.35 },
  'kreda-blysk': { texture: 'tex-gloss', blur: 0.15 },
  samokopiujacy: { texture: 'tex-ncr', blur: 0.6 },
  karton: { texture: 'tex-board', blur: 0.45 },
  kraft: { texture: 'tex-board', blur: 0.7 },
  ozdobny: { texture: 'tex-offset-h', blur: 0.6 },
};
const DEFAULT_LOOK: Look = { texture: 'tex-offset', blur: 0.6 };

const METER_LEVEL: Record<Absorbency, number> = { niska: 1, srednia: 2, wysoka: 3 };

export interface GsmRange {
  from: number;
  to: number;
}

export interface PaperView extends Look {
  id: string;
  name: string;
  shortName: string;
  kind: string;
  label: string;
  /** Gramatura słownie, np. „50, 60, 80 g/m²”. */
  gsmText: string;
  /** Zakres podświetlany na osi gramatur; null, gdy nie da się go ustalić. */
  range: GsmRange | null;
  absorbency: Absorbency;
  meter: number;
  description: string;
  uses: string;
}

function gsmText(paper: PaperData, lang: Lang): string {
  if (paper.gramatury.length === 0) return localize(paper.gramaturyOpis, lang);
  return `${paper.gramatury.join(', ')} g/m²`;
}

function gsmRange(paper: PaperData): GsmRange | null {
  if (paper.zakresGramatur) return { from: paper.zakresGramatur.od, to: paper.zakresGramatur.do };
  if (paper.gramatury.length === 0) return null;
  return { from: Math.min(...paper.gramatury), to: Math.max(...paper.gramatury) };
}

export function toPaperView(entry: CollectionEntry<'papiery'>, lang: Lang): PaperView {
  const paper = entry.data;
  const name = localize(paper.nazwaL10n, lang) || paper.nazwa;
  return {
    ...(LOOKS[paper.rodzaj] ?? DEFAULT_LOOK),
    id: entry.id,
    name,
    shortName: localize(paper.nazwaKrotka, lang) || name,
    kind: localize(paper.rodzajOpis, lang),
    label: localize(paper.etykieta, lang) || gsmText(paper, lang),
    gsmText: gsmText(paper, lang),
    range: gsmRange(paper),
    absorbency: paper.chlonnosc,
    meter: METER_LEVEL[paper.chlonnosc],
    description: localize(paper.opis, lang),
    uses: localize(paper.zastosowania, lang),
  };
}

/** Kąt obrotu próbnika w wachlarzu (stopnie): rozstaw 14°, środek wachlarza lekko w lewo jak w makiecie. */
export function fanAngle(index: number, count: number): number {
  return Math.round((index - (count - 1) / 2) * 14 - 1);
}
