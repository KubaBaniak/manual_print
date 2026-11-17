import { describe, expect, it, vi } from 'vitest';

import { getEnv } from '@/lib/server/env';

describe('getEnv', () => {
  it('czyta wartości z podanego źródła', () => {
    const env = getEnv({
      MAIL_PROVIDER: 'dev',
      MAIL_TO: 'biuro@example.com',
      MAIL_FROM: 'formularz@example.com',
      TURNSTILE_SECRET_KEY: 'secret',
      PUBLIC_TURNSTILE_SITE_KEY: 'site',
    });
    expect(env).toMatchObject({
      MAIL_PROVIDER: 'dev',
      MAIL_TO: 'biuro@example.com',
      MAIL_FROM: 'formularz@example.com',
      TURNSTILE_SECRET_KEY: 'secret',
      PUBLIC_TURNSTILE_SITE_KEY: 'site',
    });
  });

  it('domyślnie wybiera dostawcę dev i puste adresy', () => {
    const env = getEnv({});
    expect(env.MAIL_PROVIDER).toBe('dev');
    expect(env.MAIL_TO).toBe('');
    expect(env.MAIL_FROM).toBe('');
  });

  it('przycina spacje i ignoruje wartości, które nie są tekstem', () => {
    const env = getEnv({ MAIL_PROVIDER: ' dev ', MAIL_TO: 123, MAIL_FROM: ' a@b.pl ' });
    expect(env.MAIL_PROVIDER).toBe('dev');
    expect(env.MAIL_TO).toBe('');
    expect(env.MAIL_FROM).toBe('a@b.pl');
  });

  it('przepuszcza binding R2 bez zmiany typu', () => {
    const uploads = { put: vi.fn(), get: vi.fn() };
    expect(getEnv({ UPLOADS: uploads }).UPLOADS).toBe(uploads);
  });
});

describe('getEnv — tryb produkcyjny i flaga podglądu', () => {
  it('w prod nie ustawia domyślnie dostawcy dev', () => {
    expect(getEnv({}, { dev: false }).MAIL_PROVIDER).toBe('');
    expect(getEnv({ MAIL_PROVIDER: 'dev' }, { dev: false }).MAIL_PROVIDER).toBe('dev');
  });

  it('czyta flagę ALLOW_DEV_SERVICES', () => {
    expect(getEnv({ ALLOW_DEV_SERVICES: '1' }).ALLOW_DEV_SERVICES).toBe('1');
    expect(getEnv({}).ALLOW_DEV_SERVICES).toBe('');
  });

  it('w dev czyta process.env, ale jawne źródło ma pierwszeństwo', () => {
    const previous = process.env.MAIL_TO;
    process.env.MAIL_TO = 'z-env@example.com';
    try {
      expect(getEnv().MAIL_TO).toBe('z-env@example.com');
      expect(getEnv({ MAIL_TO: 'ze-zrodla@example.com' }).MAIL_TO).toBe('ze-zrodla@example.com');
    } finally {
      if (previous === undefined) delete process.env.MAIL_TO;
      else process.env.MAIL_TO = previous;
    }
  });
});
