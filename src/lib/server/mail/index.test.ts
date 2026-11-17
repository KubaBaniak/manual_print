import { describe, expect, it, vi } from 'vitest';

import { createMailProvider } from '@/lib/server/mail';
import type { MailMessage, MailProvider } from '@/lib/server/mail';

const message: MailMessage = {
  to: 'biuro@example.com',
  from: 'formularz@example.com',
  subject: 'Temat',
  text: 'Treść',
  html: '<p>Treść</p>',
};

describe('createMailProvider', () => {
  it('bez MAIL_PROVIDER zwraca dostawcę dev (loguje przez console)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const provider: MailProvider = createMailProvider({});
      await provider.send(message);
      expect(warn).toHaveBeenCalledOnce();
    } finally {
      warn.mockRestore();
    }
  });

  it('akceptuje „dev” niezależnie od wielkości liter i spacji', () => {
    expect(() => createMailProvider({ MAIL_PROVIDER: ' DEV ' })).not.toThrow();
  });

  it('nieznany dostawca to błąd konfiguracji', () => {
    expect(() => createMailProvider({ MAIL_PROVIDER: 'sendgrid' })).toThrow(/sendgrid/);
  });

  it('poza dev wymaga ALLOW_DEV_SERVICES dla dostawcy dev lub braku wartości', () => {
    expect(() => createMailProvider({ MAIL_PROVIDER: 'dev' }, { dev: false })).toThrow(/ALLOW_DEV_SERVICES/);
    expect(() => createMailProvider({}, { dev: false })).toThrow(/ALLOW_DEV_SERVICES/);
    expect(() =>
      createMailProvider({ MAIL_PROVIDER: 'dev', ALLOW_DEV_SERVICES: '1' }, { dev: false }),
    ).not.toThrow();
  });
});

describe('createMailProvider: resend', () => {
  it('z kluczem zwraca dostawcę, bez klucza rzuca błąd konfiguracji (także poza dev)', () => {
    expect(() =>
      createMailProvider({ MAIL_PROVIDER: 'resend', RESEND_API_KEY: 're_x' }, { dev: false }),
    ).not.toThrow();
    expect(() => createMailProvider({ MAIL_PROVIDER: 'resend' }, { dev: false })).toThrow(/RESEND_API_KEY/);
  });
});
