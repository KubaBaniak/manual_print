import type { MailMessage, MailProvider } from '@/lib/server/mail/types';

/** Wstrzykiwany w testach; domyślnie wiadomość trafia do konsoli. */
export type MailLogger = (message: MailMessage) => void;

function logToConsole(message: MailMessage): void {
  const replyTo = message.replyTo ? `, reply-to ${message.replyTo}` : '';
  console.warn(
    `[mail:dev] ${message.from} → ${message.to}${replyTo}\nTemat: ${message.subject}\n\n${message.text}`,
  );
}

/** Dostawca deweloperski: nie wysyła nic, tylko wypisuje wiadomość (z pełną treścią tekstową). */
export function createDevMailProvider(log: MailLogger = logToConsole): MailProvider {
  return {
    async send(message: MailMessage): Promise<void> {
      log(message);
    },
  };
}
