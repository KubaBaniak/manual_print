import { afterEach, describe, expect, it, vi } from 'vitest';

import { trackFormSubmit } from '@/lib/analytics/track';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('trackFormSubmit', () => {
  it('bez dataLayer nic nie robi i nie tworzy kolejki', () => {
    const fakeWindow = {};
    vi.stubGlobal('window', fakeWindow);

    expect(() => trackFormSubmit('quote')).not.toThrow();
    expect(Object.keys(fakeWindow)).toEqual([]);
  });

  it('dodaje dokładnie jeden wpis dla formularza wyceny', () => {
    const dataLayer: unknown[] = [];
    vi.stubGlobal('window', { dataLayer });

    trackFormSubmit('quote');

    expect(dataLayer).toEqual([{ event: 'form_submit', form: 'quote' }]);
  });

  it('dodaje dokładnie jeden wpis dla szybkiego kontaktu', () => {
    const dataLayer: unknown[] = [];
    vi.stubGlobal('window', { dataLayer });

    trackFormSubmit('quick_contact');

    expect(dataLayer).toEqual([{ event: 'form_submit', form: 'quick_contact' }]);
  });

  it('nie nadpisuje istniejących wpisów', () => {
    const existing = { 'gtm.start': 123, event: 'gtm.js' };
    const dataLayer: unknown[] = [existing];
    vi.stubGlobal('window', { dataLayer });

    trackFormSubmit('quick_contact');

    expect(dataLayer).toHaveLength(2);
    expect(dataLayer[0]).toBe(existing);
    expect(dataLayer[1]).toEqual({ event: 'form_submit', form: 'quick_contact' });
  });
});
