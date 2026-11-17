import { describe, expect, it } from 'vitest';

import { defaultSpec } from '@/lib/forms/products';
import { handleContact } from '@/pages/api/kontakt';
import { handleQuote } from '@/pages/api/wycena';

const ENV = {
  MAIL_PROVIDER: 'dev',
  MAIL_TO: 'biuro@example.com',
  MAIL_FROM: 'formularz@example.com',
  TURNSTILE_SECRET_KEY: 'secret',
  FORM_LIMITER: { limit: async () => ({ success: false }) },
};

const HEADERS = { 'cf-connecting-ip': '1.2.3.4' };

describe('limit zgłoszeń (binding FORM_LIMITER)', () => {
  it('POST /api/kontakt zwraca 429 rate_limited przed czytaniem ciała', async () => {
    const request = new Request('http://localhost/api/kontakt/', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...HEADERS },
      body: '{}',
    });
    const response = await handleContact(request, { env: ENV, dev: true });
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ ok: false, error: 'rate_limited' });
  });

  it('POST /api/wycena zwraca 429 rate_limited', async () => {
    const form = new FormData();
    form.append('dane', JSON.stringify({ produkt: 'broszura', spec: defaultSpec('broszura') }));
    const request = new Request('http://localhost/api/wycena/', {
      method: 'POST',
      body: form,
      headers: HEADERS,
    });
    const response = await handleQuote(request, { env: ENV, dev: true });
    expect(response.status).toBe(429);
  });
});
