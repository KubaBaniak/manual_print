// Drobne formatowanie tekstów i danych do wyświetlenia.

/** „+48 62 720 14 20” → „tel:+48627201420” */
export function telHref(phone: string): string {
  return `tel:${phone.replaceAll(/[^\d+]/g, '')}`;
}

/** „ul. Przemysłowa 1” → „Przemysłowa 1” (adres w schema.org i na plakietce ISO). */
export function streetName(street: string): string {
  return street.replace(/^ul\.\s*/, '');
}

/** Zamienia `{klucz}` w tekstach interfejsu na wartość; nieznane miejsca zostają bez zmian. */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replaceAll(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
}
