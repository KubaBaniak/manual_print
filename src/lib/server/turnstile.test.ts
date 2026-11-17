import { describe, expect, it } from 'vitest';

import { verifyTurnstile } from '@/lib/server/turnstile';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('verifyTurnstile request', () => {
  it('posts token, secret and ip to siteverify and accepts success', async () => {
    let request: { url: string; init: RequestInit } | undefined;
    async function fakeFetch(url: string, init: RequestInit): Promise<Response> {
      request = { url, init };
      return jsonResponse({ success: true });
    }
    const ok = await verifyTurnstile('token', 'secret', { fetch: fakeFetch, ip: '203.0.113.5' });
    expect(ok).toBe(true);
    expect(request?.url).toBe(VERIFY_URL);
    expect(request?.init.method).toBe('POST');
    expect(request?.init.headers).toEqual({ 'content-type': 'application/x-www-form-urlencoded' });
    expect(request?.init.body).toBeInstanceOf(URLSearchParams);
    if (request?.init.body instanceof URLSearchParams) {
      expect(request.init.body.get('secret')).toBe('secret');
      expect(request.init.body.get('response')).toBe('token');
      expect(request.init.body.get('remoteip')).toBe('203.0.113.5');
    }
  });

  it('omits remoteip when no ip is given', async () => {
    let body: URLSearchParams | undefined;
    async function fakeFetch(_url: string, init: RequestInit): Promise<Response> {
      if (init.body instanceof URLSearchParams) body = init.body;
      return jsonResponse({ success: true });
    }
    expect(await verifyTurnstile('token', 'secret', { fetch: fakeFetch })).toBe(true);
    expect(body?.has('remoteip')).toBe(false);
  });
});

describe('verifyTurnstile failures', () => {
  it('fails closed when Turnstile reports failure', async () => {
    async function fakeFetch(): Promise<Response> {
      return jsonResponse({ success: false });
    }
    expect(await verifyTurnstile('token', 'secret', { fetch: fakeFetch })).toBe(false);
  });

  it('fails closed when the response is not a 200', async () => {
    async function fakeFetch(): Promise<Response> {
      return jsonResponse({ success: true }, 500);
    }
    expect(await verifyTurnstile('token', 'secret', { fetch: fakeFetch })).toBe(false);
  });

  it('fails closed on network errors and invalid JSON', async () => {
    async function offline(): Promise<Response> {
      throw new Error('offline');
    }
    async function brokenJson(): Promise<Response> {
      return new Response('not json', { status: 200 });
    }
    expect(await verifyTurnstile('token', 'secret', { fetch: offline })).toBe(false);
    expect(await verifyTurnstile('token', 'secret', { fetch: brokenJson })).toBe(false);
  });

  it('fails closed without calling fetch for an empty token or secret', async () => {
    async function neverCalled(): Promise<Response> {
      throw new Error('fetch should not be called');
    }
    expect(await verifyTurnstile('', 'secret', { fetch: neverCalled })).toBe(false);
    expect(await verifyTurnstile('token', '', { fetch: neverCalled })).toBe(false);
  });
});
