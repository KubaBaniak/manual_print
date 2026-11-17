import { createDevMailProvider } from '@/lib/server/mail/dev-provider';
import { buildContactMail, buildQuoteMail } from '@/lib/server/mail/templates';
import type { MailMessage, MailProvider } from '@/lib/server/mail/types';

export type { MailMessage, MailProvider };
export { buildContactMail, buildQuoteMail };

export interface MailProviderEnv {
  MAIL_PROVIDER?: string;
}

/**
 * Wybór dostawcy po `MAIL_PROVIDER`. Nieznana wartość to błąd konfiguracji (nie cichy log),
 * dopiero implementacja zadania 6.1 doda dostawcę produkcyjnego.
 */
export function createMailProvider(env: MailProviderEnv): MailProvider {
  const provider = (env.MAIL_PROVIDER ?? 'dev').trim().toLowerCase();
  if (provider === 'dev') return createDevMailProvider();
  throw new Error(`Nieznany MAIL_PROVIDER: „${provider}”. Obsługiwany na razie tylko „dev”.`);
}
