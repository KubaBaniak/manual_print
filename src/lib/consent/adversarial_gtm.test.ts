/* eslint-disable unicorn/filename-case -- adversarial_* filenames are required by the task */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadGtm } from './gtm';

interface FakeScript {
  async?: boolean;
  src?: string;
  tagName?: string;
}

function stubDocument(): FakeScript[] {
  const appended: FakeScript[] = [];
  vi.stubGlobal('document', {
    createElement: (tagName: string): FakeScript => ({ tagName }),
    head: { append: (element: FakeScript) => appended.push(element) },
  });
  return appended;
}

function stubWindow(dataLayer?: unknown[]): { dataLayer?: unknown[] } {
  const win: { dataLayer?: unknown[] } = dataLayer === undefined ? {} : { dataLayer };
  vi.stubGlobal('window', win);
  return win;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadGtm dataLayer bootstrap', () => {
  it('queues the gtm.start bootstrap entry', () => {
    const win = stubWindow();
    stubDocument();
    loadGtm('GTM-ABC1234');

    expect(win.dataLayer).toHaveLength(1);
    const entry = win.dataLayer?.[0] as Record<string, unknown>;
    expect(entry.event).toBe('gtm.js');
    expect(typeof entry['gtm.start']).toBe('number');
  });

  it('keeps pre-existing dataLayer entries', () => {
    const existing = { event: 'consent', value: 'default' };
    const win = stubWindow([existing]);
    stubDocument();
    loadGtm('GTM-ABC1234');

    expect(win.dataLayer?.[0]).toBe(existing);
    expect(win.dataLayer).toHaveLength(2);
  });
});

describe('loadGtm script injection', () => {
  it('injects an async script with the standard GTM url', () => {
    stubWindow();
    const appended = stubDocument();
    loadGtm('GTM-ABC1234');

    expect(appended).toHaveLength(1);
    expect(appended[0]?.async).toBe(true);
    expect(appended[0]?.src).toBe('https://www.googletagmanager.com/gtm.js?id=GTM-ABC1234');
  });

  it('is not idempotent: a repeated call injects a second GTM script', () => {
    stubWindow();
    const appended = stubDocument();
    loadGtm('GTM-ABC1234');
    loadGtm('GTM-ABC1234');

    expect(appended).toHaveLength(2);
  });
});

describe('loadGtm container id encoding', () => {
  it('percent-encodes special characters in the container id', () => {
    stubWindow();
    const appended = stubDocument();
    loadGtm('GTM-A&B/C?D#E');

    expect(appended[0]?.src).toBe('https://www.googletagmanager.com/gtm.js?id=GTM-A%26B%2FC%3FD%23E');
  });

  it('encodes spaces instead of allowing them into the query string', () => {
    stubWindow();
    const appended = stubDocument();
    loadGtm('GTM ABC');

    expect(appended[0]?.src).toBe('https://www.googletagmanager.com/gtm.js?id=GTM%20ABC');
  });

  it('does not let an HTML/script payload break out of the src attribute', () => {
    stubWindow();
    const appended = stubDocument();
    loadGtm('"><script>alert(1)</script>');

    const src = appended[0]?.src ?? '';
    expect(src).not.toContain('<');
    expect(src).not.toContain('>');
    expect(src).not.toContain('"');
    expect(src).toBe(
      `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent('"><script>alert(1)</script>')}`,
    );
  });
});
