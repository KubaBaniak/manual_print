import { describe, expect, it } from 'vitest';

import { isRateLimited } from '@/lib/server/rate-limit';

function request(ip?: string): Request {
  return new Request('http://localhost/api/kontakt/', {
    method: 'POST',
    headers: ip ? { 'cf-connecting-ip': ip } : {},
  });
}

function limiter(success: boolean): {
  limit: (o: { key: string }) => Promise<{ success: boolean }>;
  keys: string[];
} {
  const keys: string[] = [];
  return {
    keys,
    async limit({ key }) {
      keys.push(key);
      return { success };
    },
  };
}

describe('isRateLimited', () => {
  it('blokuje, gdy usługa limitu odmawia, i przekazuje IP jako klucz', async () => {
    const service = limiter(false);
    expect(await isRateLimited(service, request('1.2.3.4'))).toBe(true);
    expect(service.keys).toEqual(['1.2.3.4']);
  });

  it('przepuszcza, gdy limit nie jest przekroczony', async () => {
    expect(await isRateLimited(limiter(true), request('1.2.3.4'))).toBe(false);
  });

  it('bez bindingu albo bez IP nie blokuje', async () => {
    expect(await isRateLimited(undefined, request('1.2.3.4'))).toBe(false);
    expect(await isRateLimited(limiter(false), request())).toBe(false);
  });

  it('błąd usługi limitu nie blokuje formularza', async () => {
    const broken = {
      async limit(): Promise<{ success: boolean }> {
        throw new Error('down');
      },
    };
    expect(await isRateLimited(broken, request('1.2.3.4'))).toBe(false);
  });
});
