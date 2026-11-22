import { afterEach, describe, expect, it, vi } from 'vitest';

import { shouldLoadGtm, watchConsentForGtm } from './gtm-gate';

vi.mock('./gtm', () => ({ loadGtm: vi.fn() }));
const { loadGtm } = await import('./gtm');

type Listener = (event: Event) => void;

function stubWindow(): Map<string, Listener> {
  const listeners = new Map<string, Listener>();
  vi.stubGlobal('window', {
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
    requestIdleCallback: (task: () => void) => task(),
  });
  return listeners;
}

function consentEvent(categories: string[]): Event {
  return { detail: { cookie: { categories } } } as unknown as Event;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(loadGtm).mockClear();
});

describe('shouldLoadGtm', () => {
  it('loads only for analytics or marketing', () => {
    expect(shouldLoadGtm(['necessary'])).toBe(false);
    expect(shouldLoadGtm(['necessary', 'external'])).toBe(false);
    expect(shouldLoadGtm(['necessary', 'analytics'])).toBe(true);
    expect(shouldLoadGtm(['necessary', 'marketing'])).toBe(true);
  });
});

describe('watchConsentForGtm', () => {
  it('does not load GTM before any consent', () => {
    stubWindow();
    watchConsentForGtm('GTM-TEST');
    expect(loadGtm).not.toHaveBeenCalled();
  });

  it('does not load GTM when only necessary or external is accepted', () => {
    const listeners = stubWindow();
    watchConsentForGtm('GTM-TEST');
    listeners.get('cc:onConsent')?.(consentEvent(['necessary', 'external']));
    expect(loadGtm).not.toHaveBeenCalled();
  });

  it('loads GTM once after analytics consent, even when events repeat', () => {
    const listeners = stubWindow();
    watchConsentForGtm('GTM-TEST');
    listeners.get('cc:onConsent')?.(consentEvent(['necessary', 'analytics']));
    listeners.get('cc:onChange')?.(consentEvent(['necessary', 'analytics', 'marketing']));
    expect(loadGtm).toHaveBeenCalledTimes(1);
    expect(loadGtm).toHaveBeenCalledWith('GTM-TEST');
  });

  it('loads GTM after a later change to marketing', () => {
    const listeners = stubWindow();
    watchConsentForGtm('GTM-TEST');
    listeners.get('cc:onConsent')?.(consentEvent(['necessary']));
    listeners.get('cc:onChange')?.(consentEvent(['necessary', 'marketing']));
    expect(loadGtm).toHaveBeenCalledTimes(1);
  });

  it('tolerates events without detail', () => {
    const listeners = stubWindow();
    watchConsentForGtm('GTM-TEST');
    expect(() => listeners.get('cc:onConsent')?.({} as Event)).not.toThrow();
    expect(loadGtm).not.toHaveBeenCalled();
  });
});
