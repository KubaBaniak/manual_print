import { describe, expect, it } from 'vitest';

import { parseRange, rangeResponse } from '@/lib/server/byte-range';

const SIZE = 1000;

describe('parseRange', () => {
  it('czyta zwykły, otwarty i końcowy zakres', () => {
    expect(parseRange('bytes=0-99', SIZE)).toEqual({ start: 0, end: 99 });
    expect(parseRange('bytes=900-', SIZE)).toEqual({ start: 900, end: 999 });
    expect(parseRange('bytes=-100', SIZE)).toEqual({ start: 900, end: 999 });
    expect(parseRange('bytes=0-1', SIZE)).toEqual({ start: 0, end: 1 });
  });

  it('przycina koniec do rozmiaru pliku', () => {
    expect(parseRange('bytes=500-5000', SIZE)).toEqual({ start: 500, end: 999 });
    expect(parseRange('bytes=-5000', SIZE)).toEqual({ start: 0, end: 999 });
  });

  it('ignoruje brak nagłówka, wiele zakresów i błędną składnię (pełny plik)', () => {
    expect(parseRange(null, SIZE)).toBeNull();
    expect(parseRange('bytes=0-1,5-6', SIZE)).toBeNull();
    expect(parseRange('items=0-1', SIZE)).toBeNull();
    expect(parseRange('bytes=-', SIZE)).toBeNull();
    expect(parseRange('bytes=50-10', SIZE)).toBeNull();
  });

  it('zakres poza plikiem jest niespełnialny', () => {
    expect(parseRange('bytes=1000-', SIZE)).toBe('unsatisfiable');
    expect(parseRange('bytes=-0', SIZE)).toBe('unsatisfiable');
  });
});

describe('rangeResponse', () => {
  const body = new Uint8Array(SIZE).map((_, index) => index % 256).buffer;
  const headers = new Headers({ 'Content-Type': 'video/mp4' });

  it('zwraca 206 z Content-Range i właściwymi bajtami', async () => {
    const response = rangeResponse(body, 'bytes=10-19', { headers });
    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 10-19/1000');
    expect(response.headers.get('Content-Length')).toBe('10');
    expect(response.headers.get('Content-Type')).toBe('video/mp4');
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([
      10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
    ]);
  });

  it('bez Range zwraca 200 z całym plikiem i Accept-Ranges', async () => {
    const response = rangeResponse(body, null, { headers });
    expect(response.status).toBe(200);
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
    expect((await response.arrayBuffer()).byteLength).toBe(SIZE);
  });

  it('zakres poza plikiem daje 416 z rozmiarem', () => {
    const response = rangeResponse(body, 'bytes=5000-', { headers });
    expect(response.status).toBe(416);
    expect(response.headers.get('Content-Range')).toBe('bytes */1000');
  });

  it('HEAD ma nagłówki zakresu, ale bez treści', async () => {
    const response = rangeResponse(body, 'bytes=0-9', { headers, head: true });
    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Length')).toBe('10');
    expect(await response.text()).toBe('');
  });
});
