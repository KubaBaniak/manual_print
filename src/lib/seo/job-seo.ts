// Tytuł i opis SEO oferty pracy, z pól oferty (stanowisko, miejsce, wymiar).

type WorkType = 'pelny' | 'czesc' | 'zmianowa';

interface JobSeoInput {
  position: string;
  place: string;
  workType: WorkType;
}

const WORK_TYPE_TEXT: Record<WorkType, string> = {
  pelny: 'Pełny etat, jedna zmiana pon.–pt.',
  czesc: 'Część etatu.',
  zmianowa: 'Praca zmianowa.',
};

/** Pierwszy człon stanowiska (przed przecinkiem), z małą pierwszą literą; skróty jak „CTP” zostają. */
export function jobShortName(position: string): string {
  const first = position.split(',')[0]?.trim() ?? position;
  return first.charAt(0).toLocaleLowerCase('pl') + first.slice(1);
}

/** „w Jarocinie” dla domyślnej lokalizacji, w innym wypadku nazwa w nawiasie (bez odmiany). */
function placeText(place: string): string {
  return place === 'Jarocin' ? 'w Jarocinie' : `(${place})`;
}

export function jobSeoTitle({ position, place }: JobSeoInput): string {
  return `Praca: ${jobShortName(position)}, ${place} | Manual Print`;
}

export function jobSeoDescription({ position, place, workType }: JobSeoInput): string {
  return `Praca: ${jobShortName(position)} w drukarni Manual Print ${placeText(place)}. ${WORK_TYPE_TEXT[workType]} Sprawdź wymagania i aplikuj.`;
}
