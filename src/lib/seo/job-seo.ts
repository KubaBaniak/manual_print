// Tytuł i opis SEO oferty pracy. Nazwa skrócona: pierwszy człon stanowiska (przed przecinkiem), małymi literami.

export function jobShortName(position: string): string {
  const first = position.split(',')[0]?.trim() ?? position;
  return first.toLocaleLowerCase('pl');
}

export function jobSeoTitle(position: string): string {
  return `Praca: ${jobShortName(position)}, Jarocin | Manual Print`;
}

/** Opis zakłada pełny etat i jedną zmianę pon.–pt. (potwierdzone w obu ofertach w src/content/oferty-pracy). */
export function jobSeoDescription(position: string): string {
  return `Praca: ${jobShortName(position)} w drukarni Manual Print w Jarocinie. Pełny etat, jedna zmiana pon.–pt. Sprawdź wymagania i aplikuj.`;
}
