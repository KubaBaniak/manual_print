import type { MailMessage, MailProvider } from '@/lib/server/mail/types';

const RESEND_URL = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

export interface ResendOptions {
  apiKey: string;
  /** Podmieniane w testach; domyślnie globalny `fetch`. */
  fetcher?: typeof fetch;
}

/**
 * Dostawca Resend (REST, bez SDK). Każdy błąd (brak klucza, sieć, status inny niż 2xx) to wyjątek,
 * a endpoint zamienia go na 502 — wiadomość nigdy nie znika po cichu. Treści odpowiedzi API
 * nie wyciekają do klienta ani do komunikatu błędu (tylko status).
 */
export function createResendProvider({ apiKey, fetcher = fetch }: ResendOptions): MailProvider {
  if (apiKey.trim() === '') throw new Error('MAIL_PROVIDER=resend wymaga sekretu RESEND_API_KEY.');
  return {
    async send(message: MailMessage): Promise<void> {
      const response = await fetcher(RESEND_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(toPayload(message)),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`Resend odrzucił wiadomość (HTTP ${response.status}).`);
    },
  };
}

function toPayload(message: MailMessage): Record<string, unknown> {
  return {
    from: message.from,
    to: [message.to],
    subject: message.subject,
    text: message.text,
    html: message.html,
    ...(message.replyTo ? { reply_to: message.replyTo } : {}),
  };
}
