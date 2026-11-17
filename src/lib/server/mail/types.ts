/** Kontrakt warstwy e-mail: dostawca dostaje gotową wiadomość i sam ją wysyła. */

export interface MailMessage {
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

export interface MailProvider {
  send(message: MailMessage): Promise<void>;
}
