import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaultSpec } from '@/lib/forms/products';
import type { MailMessage, MailProvider } from '@/lib/server/mail';
import { GET as quoteGet, handleQuote } from '@/pages/api/wycena';

const ENV = {
  MAIL_PROVIDER: 'dev',
  MAIL_TO: 'biuro@example.com',
  MAIL_FROM: 'formularz@example.com',
  TURNSTILE_SECRET_KEY: 'secret',
};

function quoteData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    produkt: 'broszura',
    spec: defaultSpec('broszura'),
    mail: 'klient@example.com',
    turnstile: 'token',
    lang: 'pl',
    website: '',
    ...overrides,
  };
}

function quoteRequest(form: FormData, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/wycena/', { method: 'POST', body: form, headers });
}

/** Formularz multipart z polem `dane` i opcjonalnym plikiem. */
function quoteForm(data: unknown, file?: File): FormData {
  const form = new FormData();
  form.append('dane', JSON.stringify(data));
  if (file) form.append('plik', file);
  return form;
}

function stubTurnstile(success = true): void {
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

describe('GET /api/wycena', () => {
  it('zwraca 405 dla metod innych niż POST', () => {
    expect(quoteGet().status).toBe(405);
  });
});

describe('POST /api/wycena — wysyłka', () => {
  it('wysyła wycenę z plikiem i linkiem do pobrania', async () => {
    stubTurnstile();
    const mail = captureMail();
    const file = new File([new TextEncoder().encode('%PDF-1.7')], 'Broszura A5.pdf', {
      type: 'application/pdf',
    });
    const response = await handleQuote(quoteRequest(quoteForm(quoteData(), file)), {
      env: ENV,
      mail: mail.provider,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mail.messages).toHaveLength(1);
    expect(mail.messages[0]?.text).toContain('Format po złożeniu: A5');
    expect(mail.messages[0]?.text).toContain('/api/plik/');
    expect(mail.messages[0]?.text).toMatch(/\/api\/plik\/[\da-f-]{36}\/Broszura-A5\.pdf\//);
  });

  it('przyjmuje żądanie bez zgody oraz stare pole zgody z cache', async () => {
    stubTurnstile();
    const mail = captureMail();
    const withoutConsent = await handleQuote(quoteRequest(quoteForm(quoteData())), {
      env: ENV,
      mail: mail.provider,
    });
    expect(withoutConsent.status).toBe(200);
    const legacy = await handleQuote(quoteRequest(quoteForm(quoteData({ zgoda: false }))), {
      env: ENV,
      mail: mail.provider,
    });
    expect(legacy.status).toBe(200);
  });

  it('wysyła wycenę bez pliku', async () => {
    stubTurnstile();
    const mail = captureMail();
    const response = await handleQuote(quoteRequest(quoteForm(quoteData())), {
      env: ENV,
      mail: mail.provider,
    });
    expect(response.status).toBe(200);
    expect(mail.messages[0]?.text).not.toContain('Plik:');
  });
});

describe('POST /api/wycena — plik', () => {
  it('odrzuca niedozwolone rozszerzenie polem `plik`', async () => {
    stubTurnstile();
    const bad = new File(['MZ'], 'skrypt.exe');
    const response = await handleQuote(quoteRequest(quoteForm(quoteData(), bad)), { env: ENV });
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      ok: false,
      error: 'validation',
      fields: { plik: 'file.type' },
    });
  });
});

describe('POST /api/wycena — walidacja i bezpieczeństwo', () => {
  it('zwraca 422 dla nieprawidłowego pola specyfikacji', async () => {
    stubTurnstile();
    const spec = { ...defaultSpec('broszura'), format: 'nie-ma' };
    const response = await handleQuote(quoteRequest(quoteForm(quoteData({ spec }))), { env: ENV });
    expect(response.status).toBe(422);
    const body = (await response.json()) as { ok: boolean; fields: Record<string, string> };
    expect(body.fields.spec).toBe('spec.option');
  });

  it('cicho akceptuje honeypot, bez wysyłki i pliku', async () => {
    const mail = captureMail();
    const file = new File(['x'], 'a.pdf');
    const response = await handleQuote(quoteRequest(quoteForm(quoteData({ website: 'bot' }), file)), {
      env: ENV,
      mail: mail.provider,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mail.messages).toHaveLength(0);
  });

  it('odrzuca obcy Origin kodem 403', async () => {
    stubTurnstile();
    const request = new Request('http://localhost/api/wycena/', {
      method: 'POST',
      body: quoteForm(quoteData()),
      headers: { origin: 'https://evil.example' },
    });
    const response = await handleQuote(request, { env: ENV });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ ok: false, error: 'origin' });
  });
});

describe('POST /api/wycena — błąd wysyłki', () => {
  it('zamienia błąd wysyłki na 502', async () => {
    stubTurnstile();
    const provider: MailProvider = {
      async send() {
        throw new Error('smtp down');
      },
    };
    const response = await handleQuote(quoteRequest(quoteForm(quoteData())), {
      env: ENV,
      mail: provider,
    });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: 'mail' });
  });
});
