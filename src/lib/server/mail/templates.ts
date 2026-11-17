/**
 * Szablony wiadomości do biura (zawsze po polsku). `reply-to` to adres klienta, więc odpowiedź
 * z programu pocztowego idzie od razu do niego. Wszystkie dane z formularza są escapowane w HTML,
 * a temat i adresy czyszczone z CR/LF (ochrona przed wstrzyknięciem nagłówków).
 */

import type { MailMessage } from '@/lib/server/mail/types';

/** Adresy biura; w testach wystarczy podać tylko te dwa pola. */
export interface MailEnv {
  MAIL_TO?: string;
  MAIL_FROM?: string;
}

export interface MailRow {
  label: string;
  value: string;
}

export interface ContactMailData {
  wiadomosc: string;
  mail: string;
  tel?: string;
  firma?: string;
  lang?: string;
}

export interface QuoteMailData {
  produkt: string;
  rows: MailRow[];
  mail: string;
  imie?: string;
  firma?: string;
  tel?: string;
  termin?: string;
  uwagi?: string;
  lang?: string;
}

const CONTACT_SUBJECT = 'Nowa wiadomość z formularza kontaktowego';
const QUOTE_SUBJECT = 'Zapytanie o wycenę';
const FOOTER = 'Wiadomość wysłana automatycznie ze strony manualprint.pl.';

/** CR/LF w nagłówku pozwalają dopisać własne nagłówki (np. Bcc), dlatego zamieniamy je na spacje. */
function headerValue(value: string): string {
  return value.replaceAll(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function htmlValue(value: string): string {
  return escapeHtml(value.replaceAll(/\r\n?/g, '\n')).replaceAll('\n', '<br>');
}

function filledRows(rows: MailRow[]): MailRow[] {
  return rows.filter((row) => row.value.trim() !== '');
}

function textBody(subject: string, rows: MailRow[]): string {
  const lines = filledRows(rows).map((row) => `${row.label}: ${row.value}`);
  return [subject, '', ...lines, '', FOOTER].join('\n');
}

function htmlRows(rows: MailRow[]): string {
  return filledRows(rows)
    .map(
      (row) =>
        `<tr><th align="left" style="padding:4px 12px 4px 0;vertical-align:top;white-space:nowrap">${escapeHtml(row.label)}</th>` +
        `<td style="padding:4px 0;vertical-align:top">${htmlValue(row.value)}</td></tr>`,
    )
    .join('');
}

function htmlBody(subject: string, rows: MailRow[]): string {
  return [
    '<!doctype html>',
    '<html lang="pl">',
    '<body style="margin:0;padding:24px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a">',
    '<div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #dddddd">',
    `<h1 style="margin:0;padding:16px 24px;background:#111111;color:#ffffff;font-size:18px">${escapeHtml(subject)}</h1>`,
    '<div style="padding:24px">',
    '<table role="presentation" style="border-collapse:collapse;font-size:14px">',
    htmlRows(rows),
    '</table>',
    `<p style="margin:24px 0 0;color:#666666;font-size:12px">${FOOTER}</p>`,
    '</div>',
    '</div>',
    '</body>',
    '</html>',
  ].join('\n');
}

interface MessageInput {
  env: MailEnv;
  replyTo: string;
  subject: string;
  rows: MailRow[];
}

function buildMessage(input: MessageInput): MailMessage {
  const subject = headerValue(input.subject);
  return {
    to: headerValue(input.env.MAIL_TO ?? ''),
    from: headerValue(input.env.MAIL_FROM ?? ''),
    replyTo: headerValue(input.replyTo),
    subject,
    text: textBody(subject, input.rows),
    html: htmlBody(subject, input.rows),
  };
}

function contactRows(data: ContactMailData): MailRow[] {
  return [
    { label: 'Wiadomość', value: data.wiadomosc },
    { label: 'E-mail', value: data.mail },
    { label: 'Telefon', value: data.tel ?? '' },
    { label: 'Firma', value: data.firma ?? '' },
    { label: 'Język', value: data.lang ?? '' },
  ];
}

function quoteRows(data: QuoteMailData, fileUrl?: string): MailRow[] {
  return [
    { label: 'Produkt', value: data.produkt },
    ...(data.rows ?? []),
    { label: 'Imię', value: data.imie ?? '' },
    { label: 'Firma', value: data.firma ?? '' },
    { label: 'E-mail', value: data.mail },
    { label: 'Telefon', value: data.tel ?? '' },
    { label: 'Termin', value: data.termin ?? '' },
    { label: 'Uwagi', value: data.uwagi ?? '' },
    { label: 'Plik', value: fileUrl ?? '' },
    { label: 'Język', value: data.lang ?? '' },
  ];
}

export function buildContactMail(data: ContactMailData, env: MailEnv): MailMessage {
  return buildMessage({
    env,
    replyTo: data.mail,
    subject: CONTACT_SUBJECT,
    rows: contactRows(data),
  });
}

/** `fileUrl` to link do pliku w R2 (formularz wyceny przyjmuje jeden załącznik). */
export function buildQuoteMail(data: QuoteMailData, env: MailEnv, fileUrl?: string): MailMessage {
  return buildMessage({
    env,
    replyTo: data.mail,
    subject: `${QUOTE_SUBJECT}: ${data.produkt}`,
    rows: quoteRows(data, fileUrl),
  });
}
