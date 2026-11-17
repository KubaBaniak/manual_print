import { describe, expect, it, vi } from 'vitest';

import { createDevMailProvider } from '@/lib/server/mail/dev-provider';
import type { MailMessage } from '@/lib/server/mail/types';

const message: MailMessage = {
  to: 'biuro@example.com',
  from: 'formularz@example.com',
  replyTo: 'klient@example.com',
  subject: 'Temat testowy',
  text: 'Treść testowa',
  html: '<p>Treść testowa</p>',
};

describe('createDevMailProvider', () => {
  it('przekazuje wiadomość do wstrzykniętego loggera', async () => {
    const log = vi.fn();
    await createDevMailProvider(log).send(message);
    expect(log).toHaveBeenCalledExactlyOnceWith(message);
  });

  it('domyślnie loguje przez console.warn (nie wysyła nic)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await createDevMailProvider().send(message);
      expect(warn).toHaveBeenCalledOnce();
      const output = warn.mock.calls[0]?.join(' ') ?? '';
      expect(output).toContain('biuro@example.com');
      expect(output).toContain('Temat testowy');
      expect(output).toContain('klient@example.com');
    } finally {
      warn.mockRestore();
    }
  });
});
