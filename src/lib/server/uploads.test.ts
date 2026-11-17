import { describe, expect, it } from 'vitest';

import {
  buildFileUrl,
  createFileStore,
  isAllowedFileName,
  MAX_UPLOAD_BYTES,
  sanitizeFileName,
  saveUpload,
} from '@/lib/server/uploads';

describe('sanitizeFileName', () => {
  it('usuwa ścieżki i znaki spoza [\\w.-], zostawia rozszerzenie', () => {
    expect(sanitizeFileName('../../etc/Pass word.PDF')).toBe('Pass-word.pdf');
    expect(sanitizeFileName('C:\\faktury\\broszura 2026-11.pdf')).toBe('broszura-2026-11.pdf');
  });

  it('nigdy nie zwraca pustej nazwy ani kropek nawigacyjnych', () => {
    expect(sanitizeFileName('')).toBe('plik');
    expect(sanitizeFileName('..')).toBe('plik');
    expect(sanitizeFileName('...')).toBe('plik');
  });
});

describe('isAllowedFileName', () => {
  it('przepuszcza tylko dozwolone rozszerzenia (bez względu na wielkość liter)', () => {
    for (const name of ['a.pdf', 'b.ZIP', 'c.ai', 'd.indd', 'e.JPG', 'f.png']) {
      expect(isAllowedFileName(name)).toBe(true);
    }
    for (const name of ['a.exe', 'b.pdf.exe', 'c', 'd.docx']) {
      expect(isAllowedFileName(name)).toBe(false);
    }
  });
});

describe('createFileStore', () => {
  it('poza dev wymaga ALLOW_DEV_SERVICES, gdy brak bindingu R2', () => {
    expect(() => createFileStore({}, { dev: false })).toThrow(/ALLOW_DEV_SERVICES/);
    expect(() => createFileStore({ ALLOW_DEV_SERVICES: '1' }, { dev: false })).not.toThrow();
  });

  it('przekazuje Blob bez kopiowania do bindingu R2', async () => {
    const uploaded: string[] = [];
    const bucket = {
      async put(key: string) {
        uploaded.push(key);
      },
      async get() {
        return null;
      },
      async delete(key: string) {
        uploaded.splice(uploaded.indexOf(key), 1);
      },
    };
    const store = createFileStore({ UPLOADS: bucket }, { dev: false });
    await store.put('uuid/a.pdf', new File(['x'], 'a.pdf'), 'application/pdf');
    expect(uploaded).toEqual(['uuid/a.pdf']);
    await store.delete('uuid/a.pdf');
    expect(uploaded).toEqual([]);
  });
});

describe('saveUpload', () => {
  it('zapisuje plik pod kluczem <uuid>/<nazwa>', async () => {
    const store = createFileStore({});
    const data = new Uint8Array([1, 2, 3]);
    const file = new File([data], 'Broszura A5.pdf', { type: 'application/pdf' });
    const result = await saveUpload(store, file);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.key).toMatch(/^[\da-f-]{36}\/Broszura-A5\.pdf$/);
    const stored = await store.get(result.key);
    expect(stored?.contentType).toBe('application/pdf');
    expect(new Uint8Array(await new Response(stored?.body).arrayBuffer())).toEqual(data);
  });

  it('odrzuca plik powyżej 20 MB i niedozwolone rozszerzenie', async () => {
    const store = createFileStore({});
    const tooLarge = await saveUpload(store, new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], 'duzy.pdf'));
    expect(tooLarge).toEqual({ ok: false, reason: 'too_large' });
    const badType = await saveUpload(store, new File(['x'], 'skrypt.exe'));
    expect(badType).toEqual({ ok: false, reason: 'type' });
  });
});

describe('buildFileUrl', () => {
  it('dodaje /api/plik/, koduje segmenty i kończy się ukośnikiem', () => {
    expect(buildFileUrl('https://www.manualprint.pl', 'u uuid/a b.pdf')).toBe(
      'https://www.manualprint.pl/api/plik/u%20uuid/a%20b.pdf/',
    );
    expect(buildFileUrl('https://www.manualprint.pl/', 'uuid/plik.pdf')).toBe(
      'https://www.manualprint.pl/api/plik/uuid/plik.pdf/',
    );
  });
});
