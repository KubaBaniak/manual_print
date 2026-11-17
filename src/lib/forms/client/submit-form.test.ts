import { describe, expect, it, vi } from 'vitest';

import { parseSubmitBody, submitForm } from '@/lib/forms/client/submit-form';

function reply(body: unknown, status = 200): typeof fetch {
  return vi.fn(() =>
    Promise.resolve(new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })),
  );
}

describe('parseSubmitBody', () => {
  it('rozpoznaje sukces', () => {
    expect(parseSubmitBody({ ok: true })).toEqual({ ok: true });
  });

  it('zachowuje znany kod błędu i pola', () => {
    expect(
      parseSubmitBody({ ok: false, error: 'validation', fields: { mail: 'mail.invalid', x: 1 } }),
    ).toEqual({
      ok: false,
      error: 'validation',
      fields: { mail: 'mail.invalid' },
    });
  });

  it('nieznany kod i śmieci dają unknown', () => {
    expect(parseSubmitBody({ ok: false, error: 'boom' })).toEqual({ ok: false, error: 'unknown' });
    expect(parseSubmitBody('x')).toEqual({ ok: false, error: 'unknown' });
  });
});

describe('submitForm', () => {
  it('wysyła JSON metodą POST', async () => {
    const fetchImpl = reply({ ok: true });
    await expect(submitForm('/api/kontakt/', { a: 1 }, fetchImpl)).resolves.toEqual({ ok: true });
    const [url, init] = vi.mocked(fetchImpl).mock.calls[0] ?? [];
    expect(url).toBe('/api/kontakt/');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"a":1}');
  });

  it('mapuje 422 na błąd z polami', async () => {
    const fetchImpl = reply({ ok: false, error: 'validation', fields: { mail: 'mail.invalid' } }, 422);
    await expect(submitForm('/x/', {}, fetchImpl)).resolves.toEqual({
      ok: false,
      error: 'validation',
      fields: { mail: 'mail.invalid' },
    });
  });

  it('odpowiedź nie-JSON to unknown, a status 5xx z ok:true nie jest sukcesem', async () => {
    await expect(submitForm('/x/', {}, reply('<html>', 502))).resolves.toEqual({
      ok: false,
      error: 'unknown',
    });
    await expect(submitForm('/x/', {}, reply({ ok: true }, 500))).resolves.toEqual({
      ok: false,
      error: 'unknown',
    });
  });

  it('błąd sieci to network', async () => {
    const fetchImpl = vi.fn<typeof fetch>(() => Promise.reject(new TypeError('offline')));
    await expect(submitForm('/x/', {}, fetchImpl)).resolves.toEqual({ ok: false, error: 'network' });
  });

  it('FormData nie dostaje nagłówka content-type', async () => {
    const fetchImpl = reply({ ok: true });
    await submitForm('/x/', new FormData(), fetchImpl);
    expect(vi.mocked(fetchImpl).mock.calls[0]?.[1]?.headers).toBeUndefined();
  });
});
