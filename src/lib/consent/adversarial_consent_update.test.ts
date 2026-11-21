/* eslint-disable unicorn/filename-case -- adversarial_* filenames are required by the task */
import CookieConsent from 'vanilla-cookieconsent';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildConsentState, updateConsent } from './consent-mode';

vi.mock('vanilla-cookieconsent', () => ({
  default: { acceptedCategory: vi.fn(() => false) },
}));

interface TestWindow {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

function setWindow(initial: TestWindow = {}): TestWindow {
  vi.stubGlobal('window', initial);
  return initial;
}

function setCategories(analytics: boolean, marketing: boolean): void {
  vi.mocked(CookieConsent.acceptedCategory).mockImplementation((name: string) => {
    if (name === 'analytics') return analytics;
    if (name === 'marketing') return marketing;
    return false;
  });
}

function asCommand(entry: unknown): unknown[] {
  expect(Array.isArray(entry)).toBe(true);
  const command = entry as unknown[];
  expect(typeof command[0]).toBe('string');
  expect(typeof command[1]).toBe('string');
  return command;
}

function installInlineGtag(win: TestWindow): void {
  win.gtag = (...args: unknown[]) => {
    const dataLayer = win.dataLayer ?? [];
    win.dataLayer = dataLayer;
    dataLayer.push(args);
  };
}

beforeEach(() => {
  setCategories(false, false);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(CookieConsent.acceptedCategory).mockReset();
});

describe('updateConsent with the inline gtag present', () => {
  it('sends the consent update to window.gtag with the mapped state', () => {
    const gtag = vi.fn();
    setWindow({ gtag });
    setCategories(true, false);
    updateConsent();

    expect(gtag).toHaveBeenCalledTimes(1);
    const [command, action, state] = gtag.mock.calls[0] ?? [];
    expect(command).toBe('consent');
    expect(action).toBe('update');
    expect(state).toEqual(buildConsentState({ analytics: true, marketing: false }));
  });

  it('appends the event after the gtag command in dataLayer', () => {
    const win = setWindow();
    installInlineGtag(win);
    updateConsent();

    expect(win.dataLayer).toHaveLength(2);
    expect(asCommand(win.dataLayer?.[0]).slice(0, 2)).toEqual(['consent', 'update']);
    expect(win.dataLayer?.[1]).toEqual({ event: 'cookie_consent_update' });
  });

  it('keeps command/event ordering across repeated calls', () => {
    const win = setWindow();
    installInlineGtag(win);
    updateConsent();
    updateConsent();

    expect(win.dataLayer).toHaveLength(4);
    for (const index of [0, 2]) expect(asCommand(win.dataLayer?.[index])[1]).toBe('update');
    for (const index of [1, 3]) {
      expect(win.dataLayer?.[index]).toEqual({ event: 'cookie_consent_update' });
    }
  });
});

describe('updateConsent category mapping', () => {
  it('queries the exact CMP category names', () => {
    setWindow({ gtag: vi.fn() });
    setCategories(true, false);
    updateConsent();

    const calls = vi.mocked(CookieConsent.acceptedCategory).mock.calls;
    expect(calls.map(([name]) => name)).toEqual(['analytics', 'marketing']);
  });

  it('maps analytics-only consent and keeps security_storage granted', () => {
    const gtag = vi.fn();
    setWindow({ gtag });
    setCategories(true, false);
    updateConsent();

    const state = gtag.mock.calls[0]?.[2] as Record<string, string>;
    expect(state).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      security_storage: 'granted',
    });
  });

  it('maps marketing-only consent without granting analytics', () => {
    const gtag = vi.fn();
    setWindow({ gtag });
    setCategories(false, true);
    updateConsent();

    const state = gtag.mock.calls[0]?.[2] as Record<string, string>;
    expect(state).toMatchObject({
      analytics_storage: 'denied',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      security_storage: 'granted',
    });
  });

  it('keeps security_storage granted when no category is accepted', () => {
    const gtag = vi.fn();
    setWindow({ gtag });
    setCategories(false, false);
    updateConsent();

    const state = gtag.mock.calls[0]?.[2] as Record<string, string>;
    expect(state.security_storage).toBe('granted');
    expect(Object.values(state).filter((value) => value === 'granted')).toHaveLength(1);
  });
});

describe('updateConsent without window.gtag', () => {
  it('does not throw when neither gtag nor dataLayer exists', () => {
    setWindow();
    expect(() => updateConsent()).not.toThrow();
  });

  // Świadoma decyzja: gtag definiuje inline skrypt z <head>; bez niego nie kolejkujemy komendy
  // (fallback pushujący tablicę zamiast obiektu Arguments byłby ignorowany przez GTM).
  it('still emits the cookie_consent_update event', () => {
    const win = setWindow();
    setCategories(true, true);
    updateConsent();

    expect(win.dataLayer).toEqual([{ event: 'cookie_consent_update' }]);
  });
});
