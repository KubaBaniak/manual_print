/** Link do ogłoszenia na Pracuj.pl; undefined, gdy pusty albo nie jest adresem http(s) (wtedy oferta nie ma przycisku „Aplikuj”). */
export function pracujLink(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    const { protocol } = new URL(trimmed);
    return protocol === 'https:' || protocol === 'http:' ? trimmed : undefined;
  } catch {
    return undefined;
  }
}
