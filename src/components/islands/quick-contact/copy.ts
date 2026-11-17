// Teksty potrzebne wyspie szybkiego kontaktu. Do przeglądarki trafia tylko ten wycinek słownika jednego języka
// (cały słownik z wyceną i trzema językami niepotrzebnie powiększałby HTML każdej strony).
import type { FormsDictionary } from '@/i18n/ui/forms-pl';

export interface QuickContactCopy {
  eyebrow: string;
  /** Wstęp z już podstawionymi godzinami pracy. */
  intro: string;
  quick: FormsDictionary['quick'];
  errors: FormsDictionary['errors'];
  api: FormsDictionary['api'];
  privacyLink: string;
  turnstileLabel: string;
}
