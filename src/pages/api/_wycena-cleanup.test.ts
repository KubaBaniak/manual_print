import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaultSpec } from '@/lib/forms/products';
import type { MailProvider } from '@/lib/server/mail';
import type { FileStore } from '@/lib/server/uploads';
import { handleQuote } from '@/pages/api/wycena';

const ENV = {
  MAIL_PROVIDER: 'dev',
  MAIL_TO: 'biuro@example.com',
  MAIL_FROM: 'formularz@example.com',
  TURNSTILE_SECRET_KEY: 'secret',
};

afterEach(() => {
  vi.unstubAllGlobals();
});

function quoteRequest(): Request {
  const form = new FormData();
  form.append(
    'dane',
    JSON.stringify({
      produkt: 'broszura',
      spec: defaultSpec('broszura'),
      mail: 'klient@example.com',
      zgoda: true,
      turnstile: 'token',
      lang: 'pl',
      website: '',
    }),
  );
  form.append('plik', new File(['%PDF-1.4'], 'druk.pdf', { type: 'application/pdf' }));
  return new Request('http://localhost/api/wycena/', { method: 'POST', body: form });
}

function memoryStore(): { store: FileStore; keys: Set<string> } {
  const keys = new Set<string>();
  return {
    keys,
    store: {
      async put(key) {
        keys.add(key);
      },
      async get() {
        return null;
      },
      async delete(key) {
        keys.delete(key);
      },
    },
  };
}

describe('POST /api/wycena: sprzątanie pliku po nieudanej wysyłce', () => {
  it('przy błędzie maila (502) usuwa zapisany plik', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
    const { store, keys } = memoryStore();
    const mail: MailProvider = {
      async send() {
        throw new Error('smtp down');
      },
    };
    const response = await handleQuote(quoteRequest(), { env: ENV, store, mail, dev: true });
    expect(response.status).toBe(502);
    expect(keys.size).toBe(0);
  });

  it('przy powodzeniu plik zostaje', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
    const { store, keys } = memoryStore();
    const mail: MailProvider = { async send() {} };
    const response = await handleQuote(quoteRequest(), { env: ENV, store, mail, dev: true });
    expect(response.status).toBe(200);
    expect(keys.size).toBe(1);
  });
});
