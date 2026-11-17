import { describe, expect, it } from 'vitest';

import { buildContactMail, buildQuoteMail } from '@/lib/server/mail';
import type { MailRow } from '@/lib/server/mail/templates';

const env = { MAIL_TO: 'biuro@example.com', MAIL_FROM: 'formularz@example.com' };

describe('buildContactMail', () => {
  it('wysyła do biura, reply-to ustawia na klienta', () => {
    const mail = buildContactMail({ wiadomosc: 'Proszę o kontakt.', mail: 'klient@example.com' }, env);
    expect(mail.to).toBe('biuro@example.com');
    expect(mail.from).toBe('formularz@example.com');
    expect(mail.replyTo).toBe('klient@example.com');
    expect(mail.text).toContain('Wiadomość: Proszę o kontakt.');
    expect(mail.text).toContain('E-mail: klient@example.com');
  });

  it('pomija puste pola opcjonalne', () => {
    const mail = buildContactMail({ wiadomosc: 'Treść', mail: 'klient@example.com' }, env);
    expect(mail.text).not.toContain('Telefon:');
    expect(mail.text).not.toContain('Firma:');
  });

  it('escapuje HTML, ale w tekście zostawia znaki bez zmian', () => {
    const data = { wiadomosc: 'Wycena <b>broszur</b> & ulotek', mail: 'klient@example.com', firma: 'A & B' };
    const mail = buildContactMail(data, env);
    expect(mail.text).toContain('Wycena <b>broszur</b> & ulotek');
    expect(mail.html).toContain('&lt;b&gt;broszur&lt;/b&gt; &amp; ulotek');
    expect(mail.html).toContain('A &amp; B');
    expect(mail.html).not.toContain('<b>broszur</b>');
  });

  it('usuwa CR/LF z tematu i nagłówków', () => {
    const mail = buildContactMail(
      { wiadomosc: 'Treść', mail: 'klient@example.com\r\nBcc: obcy@example.com' },
      { MAIL_TO: 'biuro@example.com\r\nBcc: obcy@example.com', MAIL_FROM: 'formularz@example.com' },
    );
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.to).not.toMatch(/[\r\n]/);
    expect(mail.replyTo).not.toMatch(/[\r\n]/);
  });
});

describe('buildQuoteMail', () => {
  const rows: MailRow[] = [
    { label: 'Format', value: 'A5' },
    { label: 'Nakład', value: '1000' },
  ];
  const data = {
    produkt: 'broszura',
    rows,
    imie: 'Jan',
    firma: 'Firma & Syn',
    mail: 'klient@example.com',
    uwagi: 'Linia 1\nLinia 2',
  };

  it('wstawia wiersze specyfikacji podane przez wywołującego', () => {
    const mail = buildQuoteMail(data, env);
    expect(mail.subject).toContain('broszura');
    expect(mail.text).toContain('Format: A5');
    expect(mail.text).toContain('Nakład: 1000');
    expect(mail.html).toContain('Format');
    expect(mail.html).toContain('1000');
    expect(mail.replyTo).toBe('klient@example.com');
    expect(mail.text).toContain('Linia 1\nLinia 2');
    expect(mail.html).toContain('Linia 1<br>Linia 2');
  });

  it('dodaje link do pliku, gdy jest podany', () => {
    const url = 'https://www.manualprint.pl/api/plik/abc/broszura.pdf/';
    expect(buildQuoteMail(data, env, url).text).toContain(url);
    expect(buildQuoteMail(data, env).text).not.toContain('Plik:');
  });

  it('chroni temat przed wstrzyknięciem nagłówka', () => {
    const mail = buildQuoteMail({ ...data, produkt: 'broszura\r\nBcc: obcy@example.com' }, env);
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.subject).toContain('broszura');
  });
});
