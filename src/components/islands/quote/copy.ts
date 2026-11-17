// Teksty potrzebne wyspie wyceny. Do przeglądarki trafia tylko wycinek słownika jednego języka.
import type { FormsDictionary } from '@/i18n/ui/forms-pl';

export interface QuoteFormCopy {
  quote: FormsDictionary['quote'];
  errors: FormsDictionary['errors'];
  api: FormsDictionary['api'];
  privacyLink: string;
  turnstileLabel: string;
}
