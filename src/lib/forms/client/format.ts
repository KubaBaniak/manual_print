// Podstawianie miejsc `{nazwa}` w tekstach interfejsu (np. `{mail}`, `{n}`).

/** Zamienia `{klucz}` na wartość; nieznane miejsca zostają bez zmian. */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replaceAll(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
}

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
