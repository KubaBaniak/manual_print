// Sprawdzenie pliku z formularza wyceny w przeglądarce, zanim trafi do /api/wycena/.
// Lista rozszerzeń i limit muszą zgadzać się z serwerem (src/lib/server/uploads.ts; pilnuje tego test).

export const QUOTE_FILE_EXTENSIONS = ['.pdf', '.zip', '.ai', '.indd', '.jpg', '.png'] as const;

/** Limit pliku w bajtach (20 MB, jak limit ciała żądania na serwerze). */
export const QUOTE_FILE_MAX_BYTES = 20 * 1024 * 1024;

/** Wartość atrybutu `accept` pola pliku. */
export const QUOTE_FILE_ACCEPT = QUOTE_FILE_EXTENSIONS.join(',');

/** Klucze błędów pliku (teksty w `forms.quote.errors` jako `plik.<klucz>`). */
export type FileErrorKey = 'file.type' | 'file.too_large';

function extensionOf(name: string): string {
  const index = name.lastIndexOf('.');
  return index === -1 ? '' : name.slice(index).toLowerCase();
}

/** `null`, gdy plik można wysłać. */
export function checkQuoteFile(file: Pick<File, 'name' | 'size'>): FileErrorKey | null {
  const extension = extensionOf(file.name);
  if (!QUOTE_FILE_EXTENSIONS.some((allowed) => allowed === extension)) return 'file.type';
  return file.size > QUOTE_FILE_MAX_BYTES ? 'file.too_large' : null;
}
