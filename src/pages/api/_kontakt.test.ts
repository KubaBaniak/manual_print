import { afterEach, describe, expect, it, vi } from 'vitest';

import type { MailMessage, MailProvider } from '@/lib/server/mail';
import { GET as contactGet, handleContact } from '@/pages/api/kontakt';

const ENV = {
  MAIL_PROVIDER: 'dev',
  MAIL_TO: 'biuro@example.com',
  MAIL_FROM: 'formularz@example.com',
  TURNSTILE_SECRET_KEY: 'secret',
};

const VALID = {
  wiadomosc: 'Proszę o ofertę na ulotki.',
  mail: 'klient@example.com',
  zgoda: true,
  turnstile: 'token',
  lang: 'pl',
  website: '',
};

function contactRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/kontakt/', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

function stubTurnstile(success: boolean): void {
  vi.stubGlobal(
    'fetch',
    async () =>
      new Response(JSON.stringify({ success }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
  );
}

function captureMail(): { provider: MailProvider; messages: MailMessage[] } {
  const messages: MailMessage[] = [];
  return {
    messages,
    provider: {
      async send(message) {
        messages.push(message);
      },
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GET /api/kontakt', () => {
  it('zwraca 405 dla metod innych niż POST', () => {
    expect(contactGet().status).toBe(405);
  });
});

describe('POST /api/kontakt — sukces', () => {
  it('wysyła poprawny formularz i zwraca { ok: true }', async () => {
    stubTurnstile(true);
    const mail = captureMail();
    const response = await handleContact(contactRequest(VALID), {
      env: ENV,
      mail: mail.provider,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mail.messages).toHaveLength(1);
    expect(mail.messages[0]?.text).toContain('Proszę o ofertę na ulotki.');
    expect(mail.messages[0]?.replyTo).toBe('klient@example.com');
  });

  it('cicho akceptuje honeypot, bez Turnstile i wysyłki', async () => {
    const mail = captureMail();
    const response = await handleContact(contactRequest({ ...VALID, website: 'spam' }), {
      env: ENV,
      mail: mail.provider,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mail.messages).toHaveLength(0);
  });
});

describe('POST /api/kontakt — walidacja i Origin', () => {
  it('zwraca 422 i pola przy błędnej walidacji', async () => {
    stubTurnstile(true);
    const response = await handleContact(contactRequest({ ...VALID, mail: 'nie-mail' }), {
      env: ENV,
    });
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      ok: false,
      error: 'validation',
      fields: { mail: 'mail.invalid' },
    });
  });

  it('odrzuca obcy Origin kodem 403', async () => {
    stubTurnstile(true);
    const response = await handleContact(contactRequest(VALID, { origin: 'https://evil.example' }), {
      env: ENV,
    });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false, error: 'origin' });
  });
});

describe('POST /api/kontakt — Turnstile i wysyłka', () => {
  it('odrzuca nieudaną weryfikację Turnstile kodem 403', async () => {
    stubTurnstile(false);
    const mail = captureMail();
    const response = await handleContact(contactRequest(VALID), {
      env: ENV,
      mail: mail.provider,
    });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false, error: 'turnstile' });
    expect(mail.messages).toHaveLength(0);
  });

  it('zamienia błąd wysyłki na 502 bez ujawniania szczegółów', async () => {
    stubTurnstile(true);
    const provider: MailProvider = {
      async send() {
        throw new Error('smtp down');
      },
    };
    const response = await handleContact(contactRequest(VALID), { env: ENV, mail: provider });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: 'mail' });
  });

  it('zwraca 400 dla niepoprawnego ciała JSON', async () => {
    const request = new Request('http://localhost/api/kontakt/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{to nie json',
    });
    const response = await handleContact(request, { env: ENV });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, error: 'bad_request' });
  });
});
