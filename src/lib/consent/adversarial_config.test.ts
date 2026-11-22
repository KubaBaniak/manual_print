/* eslint-disable unicorn/filename-case -- adversarial_* filenames are required by the task */
import { describe, expect, it } from 'vitest';

import { LANGS, url } from '@/i18n/routes';

import { buildConsentConfig } from './config';
import { buildConsentState, updateConsent } from './consent-mode';

const PRIVACY_URLS = {
  pl: url('pl', 'privacy'),
  en: url('en', 'privacy'),
  de: url('de', 'privacy'),
};

interface CookieMatcher {
  name: string | RegExp;
}

interface CategoryView {
  enabled?: boolean;
  readOnly?: boolean;
  autoClear?: { cookies?: CookieMatcher[] };
}

interface ModalView {
  equalWeightButtons?: boolean;
  flipButtons?: boolean;
}

interface TranslationNode {
  consentModal: { description: string };
}

interface ConfigView {
  mode?: string;
  revision?: number;
  cookie?: { name?: string; expiresAfterDays?: number };
  categories?: Record<string, CategoryView>;
  guiOptions?: { consentModal?: ModalView; preferencesModal?: ModalView };
  language?: {
    default?: string;
    autoDetect?: string;
    translations?: Record<string, TranslationNode>;
  };
  onFirstConsent?: unknown;
  onConsent?: unknown;
  onChange?: unknown;
}

function makeConfig(): ConfigView {
  return buildConsentConfig({ privacyUrls: PRIVACY_URLS }) as unknown as ConfigView;
}

function clears(category: CategoryView | undefined, cookieName: string): boolean {
  const cookies = category?.autoClear?.cookies ?? [];
  return cookies.some((cookie) =>
    typeof cookie.name === 'string' ? cookie.name === cookieName : cookie.name.test(cookieName),
  );
}

describe('buildConsentConfig mode and cookie', () => {
  it('runs in opt-in mode with a positive revision', () => {
    const config = makeConfig();
    expect(config.mode).toBe('opt-in');
    expect(Number.isInteger(config.revision)).toBe(true);
    expect(config.revision).toBeGreaterThan(0);
  });

  it('stores its cookie under a name and a bounded positive lifetime', () => {
    const cookie = makeConfig().cookie;
    expect(cookie?.name).toBeTruthy();
    expect(Number.isInteger(cookie?.expiresAfterDays)).toBe(true);
    expect(cookie?.expiresAfterDays).toBeGreaterThan(0);
    expect(cookie?.expiresAfterDays).toBeLessThanOrEqual(365);
  });
});

describe('buildConsentConfig categories', () => {
  it('declares necessary, analytics, marketing and external categories only', () => {
    const categories = makeConfig().categories ?? {};
    expect(Object.keys(categories).sort()).toEqual(['analytics', 'external', 'marketing', 'necessary']);
  });

  it('makes only the necessary category enabled and read-only', () => {
    const categories = makeConfig().categories ?? {};
    expect(categories.necessary?.enabled).toBe(true);
    expect(categories.necessary?.readOnly).toBe(true);
    for (const key of ['analytics', 'marketing', 'external']) {
      expect(categories[key]?.enabled).toBeFalsy();
      expect(categories[key]?.readOnly).toBeFalsy();
    }
  });

  it('declares external content without auto-clear cookies', () => {
    expect(makeConfig().categories?.external?.autoClear).toBeUndefined();
    expect(makeConfig().categories?.external).toEqual({});
  });

  it('keeps external content out of the Google Consent Mode mapping', () => {
    const base = { analytics: true, marketing: false };
    const withExternal = { ...base, external: true };
    expect(buildConsentState(withExternal)).toEqual(buildConsentState(base));
  });
});

describe('buildConsentConfig autoClear cookies', () => {
  it('clears analytics cookies when analytics is revoked', () => {
    const analytics = makeConfig().categories?.analytics;
    expect(clears(analytics, '_ga')).toBe(true);
    expect(clears(analytics, '_ga_ABC123')).toBe(true);
    expect(clears(analytics, '_gid')).toBe(true);
  });

  it('clears Google Ads cookies when marketing is revoked', () => {
    const marketing = makeConfig().categories?.marketing;
    expect(clears(marketing, '_gcl_au')).toBe(true);
    expect(clears(marketing, '_gcl_aw')).toBe(true);
  });

  it('does not cross-wire analytics and marketing cookies', () => {
    const categories = makeConfig().categories;
    expect(clears(categories?.analytics, '_gcl_au')).toBe(false);
    expect(clears(categories?.marketing, '_ga')).toBe(false);
    expect(clears(categories?.marketing, '_gid')).toBe(false);
  });

  it('never auto-clears the necessary category', () => {
    expect(makeConfig().categories?.necessary?.autoClear).toBeUndefined();
  });
});

describe('buildConsentConfig ui and handlers', () => {
  it('gives accept and reject buttons equal weight in both modals', () => {
    const gui = makeConfig().guiOptions;
    for (const modal of [gui?.consentModal, gui?.preferencesModal]) {
      expect(modal?.equalWeightButtons).toBe(true);
      expect(modal?.flipButtons).toBe(false);
    }
  });

  it('wires every registered lifecycle event to updateConsent', () => {
    const config = makeConfig();
    expect(config.onConsent).toBe(updateConsent);
    expect(config.onChange).toBe(updateConsent);
  });
});

describe('buildConsentConfig languages', () => {
  it('defaults to Polish with document-based language detection', () => {
    const language = makeConfig().language;
    expect(language?.default).toBe('pl');
    expect(language?.autoDetect).toBe('document');
  });

  it('provides exactly the three site languages', () => {
    const translations = makeConfig().language?.translations ?? {};
    expect(Object.keys(translations).sort()).toEqual([...LANGS].sort());
  });

  it('maps each language to its own privacy url without cross-wiring', () => {
    const translations = makeConfig().language?.translations ?? {};
    for (const lang of LANGS) {
      const description = translations[lang]?.consentModal.description ?? '';
      expect(description).toContain(`href="${PRIVACY_URLS[lang]}"`);
      for (const other of LANGS) {
        if (other !== lang) expect(description).not.toContain(PRIVACY_URLS[other]);
      }
    }
  });
});
