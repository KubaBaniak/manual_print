import { describe, expect, it, vi } from 'vitest';

import { createResendProvider } from '@/lib/server/mail/resend-provider';
import type { MailMessage } from '@/lib/server/mail/types';

const message: MailMessage = {
  to: 'biuro@example.com',
  from: 'formularze@send.example.com',
  replyTo: 'klient@example.com',
  subject: 'Temat',
  text: 'Treść',
  html: '<p>Treść</p>',
};

function fakeFetch(status: number): ReturnType<typeof vi.fn> {
  return vi.fn(async () => new Response('{"secret":"x"}', { status }));
}

describe('createResendProvider', () => {
  it('wysyła POST z kluczem w nagłówku i poprawnym ładunkiem', async () => {
    const fetcher = fakeFetch(200);
    await createResendProvider({ apiKey: 're_test', fetcher: fetcher as unknown as typeof fetch }).send(
      message,
    );
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer re_test');
    expect(JSON.parse(String(init.body))).toEqual({
      from: message.from,
      to: ['biuro@example.com'],
      subject: 'Temat',
      text: 'Treść',
      html: '<p>Treść</p>',
      reply_to: 'klient@example.com',
    });
  });

  it('pomija reply_to, gdy go nie ma', async () => {
    const fetcher = fakeFetch(200);
    const { replyTo: _omit, ...rest } = message;
    await createResendProvider({ apiKey: 'k', fetcher: fetcher as unknown as typeof fetch }).send(rest);
    const [, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).not.toHaveProperty('reply_to');
  });

  it('status inny niż 2xx to wyjątek bez treści odpowiedzi', async () => {
    const provider = createResendProvider({
      apiKey: 'k',
      fetcher: fakeFetch(422) as unknown as typeof fetch,
    });
    await expect(provider.send(message)).rejects.toThrow(/HTTP 422/);
    await expect(provider.send(message)).rejects.not.toThrow(/secret/);
  });

  it('błąd sieci przechodzi jako wyjątek', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('network');
    });
    const provider = createResendProvider({ apiKey: 'k', fetcher: fetcher as unknown as typeof fetch });
    await expect(provider.send(message)).rejects.toThrow('network');
  });

  it('pusty klucz to błąd konfiguracji', () => {
    expect(() => createResendProvider({ apiKey: '  ' })).toThrow(/RESEND_API_KEY/);
  });
});
