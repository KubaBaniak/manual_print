import { createDevMailProvider } from '@/lib/server/mail/dev-provider';
import { createResendProvider } from '@/lib/server/mail/resend-provider';
import { buildContactMail, buildQuoteMail } from '@/lib/server/mail/templates';
import type { MailMessage, MailProvider } from '@/lib/server/mail/types';
import { devServicesAllowed, isDevRuntime, type DevServicesEnv } from '@/lib/server/runtime';

export type { MailMessage, MailProvider };
export { buildContactMail, buildQuoteMail };

export interface MailProviderEnv extends DevServicesEnv {
  MAIL_PROVIDER?: string;
  RESEND_API_KEY?: string;
}

export interface MailProviderOptions {
  /** Wymusza tryb dev/prod w testach (domyślnie `import.meta.env.DEV`). */
  dev?: boolean;
}

/**
 * Wybór dostawcy po `MAIL_PROVIDER`. Dostawca `dev` (albo brak wartości) jest dozwolony tylko
 * w dev/testach lub z `ALLOW_DEV_SERVICES=1`; poza tym rzucamy błąd, żeby endpoint zwrócił 502
 * zamiast cicho logować wiadomości na produkcji. Nieznana nazwa to błąd konfiguracji.
 */
export function createMailProvider(env: MailProviderEnv, options: MailProviderOptions = {}): MailProvider {
  const provider = (env.MAIL_PROVIDER ?? 'dev').trim().toLowerCase();
  const dev = options.dev ?? isDevRuntime();
  if (provider === '' || provider === 'dev') {
    if (!devServicesAllowed(env, dev)) {
      throw new Error('Dostawca „dev” wymaga ALLOW_DEV_SERVICES=1 poza dev/testami.');
    }
    return createDevMailProvider();
  }
  if (provider === 'resend') return createResendProvider({ apiKey: env.RESEND_API_KEY ?? '' });
  throw new Error(`Nieznany MAIL_PROVIDER: „${provider}”. Obsługiwani: „dev”, „resend”.`);
}
