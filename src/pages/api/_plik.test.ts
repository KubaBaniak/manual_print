import { describe, expect, it } from 'vitest';

import { createFileStore } from '@/lib/server/uploads';
import { handleFileRequest } from '@/pages/api/plik/[...key]';

describe('GET /api/plik/<klucz>/', () => {
  it('zwraca 404, gdy pliku nie ma', async () => {
    const response = await handleFileRequest(new Request('http://localhost/api/plik/brak/'), {
      store: createFileStore({}),
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ ok: false, error: 'not_found' });
  });

  it('strumieniuje zapisany plik jako załącznik bez indeksowania', async () => {
    const store = createFileStore({});
    const data = new TextEncoder().encode('%PDF-1.7 test');
    await store.put(
      '11111111-1111-1111-1111-111111111111/broszura.pdf',
      new File([data], 'broszura.pdf', { type: 'application/pdf' }),
      'application/pdf',
    );

    const response = await handleFileRequest(
      new Request('http://localhost/api/plik/11111111-1111-1111-1111-111111111111/broszura.pdf/'),
      { store },
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(response.headers.get('content-disposition')).toBe('attachment; filename="broszura.pdf"');
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(new TextDecoder().decode(await response.arrayBuffer())).toBe('%PDF-1.7 test');
  });

  it('przyjmuje adres bez końcowego ukośnika', async () => {
    const store = createFileStore({});
    await store.put('uuid/plik.png', new File([new Uint8Array([1])], 'plik.png'), 'image/png');
    const response = await handleFileRequest(new Request('http://localhost/api/plik/uuid/plik.png'), {
      store,
    });
    expect(response.status).toBe(200);
  });

  it('poza dev bez bindingu UPLOADS zwraca 502 upload', async () => {
    const response = await handleFileRequest(new Request('http://localhost/api/plik/brak/'), {
      dev: false,
    });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: 'upload' });
  });
});
