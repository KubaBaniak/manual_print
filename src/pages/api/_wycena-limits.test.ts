import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaultSpec } from '@/lib/forms/products';
import { MAX_JSON_FIELD_BYTES } from '@/lib/server/form-request';
import { createFileStore, MAX_UPLOAD_BYTES } from '@/lib/server/uploads';
import { handleQuote } from '@/pages/api/wycena';

const ENV = {
  MAIL_PROVIDER: 'dev',
  MAIL_TO: 'biuro@example.com',
  MAIL_FROM: 'formularz@example.com',
  TURNSTILE_SECRET_KEY: 'secret',
};

function quoteData(): Record<string, unknown> {
  return {
    produkt: 'broszura',
    spec: defaultSpec('broszura'),
    mail: 'klient@example.com',
    zgoda: true,
    turnstile: 'token',
    lang: 'pl',
    website: '',
  };
}

function quoteForm(data: unknown): FormData {
  const form = new FormData();
  form.append('dane', JSON.stringify(data));
  return form;
}

function quoteRequest(form: FormData, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/wycena/', { method: 'POST', body: form, headers });
}

/** Ciało strumieniowe bez `Content-Length` — tak samo jak żądanie chunked. */
function streamedRequest(chunks: Uint8Array[]): Request {
  let index = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const chunk = chunks[index];
      if (chunk === undefined) {
        controller.close();
        return;
      }
      controller.enqueue(chunk);
      index += 1;
    },
  });
  const init: RequestInit & { duplex: 'half' } = {
    method: 'POST',
    headers: { 'content-type': 'multipart/form-data; boundary=test' },
    body,
    duplex: 'half',
  };
  return new Request('http://localhost/api/wycena/', init);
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

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('POST /api/wycena — limity i tryb produkcyjny', () => {
  it('odrzuca ciało > 20 MB bez nagłówka Content-Length', async () => {
    const chunk = new Uint8Array(1024 * 1024);
    const count = MAX_UPLOAD_BYTES / chunk.byteLength + 1;
    const chunks = Array.from({ length: count }, () => chunk);
    const response = await handleQuote(streamedRequest(chunks), { env: ENV });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ ok: false, error: 'too_large' });
  });

  it('odrzuca pole `dane` większe niż 64 KB', async () => {
    const form = new FormData();
    form.append('dane', 'x'.repeat(MAX_JSON_FIELD_BYTES + 1));
    const response = await handleQuote(quoteRequest(form), { env: ENV });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ ok: false, error: 'too_large' });
  });

  it('poza dev odrzuca brak bindingu UPLOADS bez ALLOW_DEV_SERVICES (502 upload)', async () => {
    stubTurnstile();
    const request = quoteRequest(quoteForm(quoteData()), { origin: 'http://localhost' });
    const response = await handleQuote(request, { env: ENV, dev: false });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: 'upload' });
  });

  it('ALLOW_DEV_SERVICES=1 dopuszcza brak UPLOADS i dostawcę dev w podglądzie', async () => {
    stubTurnstile();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const request = quoteRequest(quoteForm(quoteData()), { origin: 'http://localhost' });
      const response = await handleQuote(request, {
        env: { ...ENV, ALLOW_DEV_SERVICES: '1' },
        dev: false,
      });
      expect(response.status).toBe(200);
    } finally {
      warn.mockRestore();
    }
  });

  it('poza dev odrzuca dostawcę dev także przy wstrzykniętym magazynie (502 mail)', async () => {
    stubTurnstile();
    const store = createFileStore({ ALLOW_DEV_SERVICES: '1' }, { dev: false });
    const request = quoteRequest(quoteForm(quoteData()), { origin: 'http://localhost' });
    const response = await handleQuote(request, { env: ENV, dev: false, store });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: 'mail' });
  });
});
