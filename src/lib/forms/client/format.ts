// Podział tekstów interfejsu wokół `{link}` (podstawianie `{nazwa}`: `@/lib/format`).

export interface LinkParts {
  before: string;
  after: string;
}

/** Dzieli tekst na część przed i po `{link}`, żeby wstawić między nie prawdziwy element <a>. */
export function splitLink(template: string): LinkParts {
  const index = template.indexOf('{link}');
  if (index === -1) return { before: template, after: '' };
  return { before: template.slice(0, index), after: template.slice(index + '{link}'.length) };
}
