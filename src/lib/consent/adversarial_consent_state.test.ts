/* eslint-disable unicorn/filename-case -- adversarial_* filenames are required by the task */
import { describe, expect, it } from 'vitest';

import { buildConsentState } from './consent-mode';

const ALL_COMBOS = [
  { analytics: false, marketing: false },
  { analytics: true, marketing: false },
  { analytics: false, marketing: true },
  { analytics: true, marketing: true },
] as const;

const ADS_KEYS = ['ad_storage', 'ad_user_data', 'ad_personalization'] as const;

function grantedKeys(state: ReturnType<typeof buildConsentState>): string[] {
  return Object.entries(state)
    .filter(([, value]) => value === 'granted')
    .map(([key]) => key);
}

describe('buildConsentState security baseline', () => {
  it('always keeps security_storage granted for every combination', () => {
    for (const combo of ALL_COMBOS) {
      expect(buildConsentState(combo).security_storage).toBe('granted');
    }
  });

  it('grants exactly one signal when nothing is accepted', () => {
    const state = buildConsentState({ analytics: false, marketing: false });
    expect(grantedKeys(state)).toEqual(['security_storage']);
  });

  it('grants all five signals when both categories are accepted', () => {
    const state = buildConsentState({ analytics: true, marketing: true });
    expect(Object.values(state)).toEqual(Array<string>(5).fill('granted'));
  });

  it('treats runtime falsy flags as denial instead of granting access', () => {
    const state = buildConsentState({
      analytics: 0 as unknown as boolean,
      marketing: null as unknown as boolean,
    });
    expect(Object.values(state)).toEqual(['denied', 'denied', 'denied', 'denied', 'granted']);
  });
});

describe('buildConsentState category mapping', () => {
  it('denies every ad signal when marketing is rejected', () => {
    const state = buildConsentState({ analytics: true, marketing: false });
    for (const key of ADS_KEYS) expect(state[key]).toBe('denied');
    expect(state.analytics_storage).toBe('granted');
  });

  it('denies analytics_storage when analytics is rejected', () => {
    const state = buildConsentState({ analytics: false, marketing: true });
    expect(state.analytics_storage).toBe('denied');
    for (const key of ADS_KEYS) expect(state[key]).toBe('granted');
  });

  it('never reports granted for a denied category', () => {
    for (const combo of ALL_COMBOS) {
      const granted = grantedKeys(buildConsentState(combo));
      if (!combo.analytics) expect(granted).not.toContain('analytics_storage');
      if (!combo.marketing) for (const key of ADS_KEYS) expect(granted).not.toContain(key);
    }
  });
});

describe('buildConsentState result shape', () => {
  it('returns only the documented Consent Mode keys and values', () => {
    const state = buildConsentState({ analytics: true, marketing: true });
    expect(Object.keys(state).sort()).toEqual(
      ['ad_personalization', 'ad_storage', 'ad_user_data', 'analytics_storage', 'security_storage'].sort(),
    );
    for (const value of Object.values(state)) expect(['granted', 'denied']).toContain(value);
  });

  it('is pure: mutating one result does not leak into the next call', () => {
    const first = buildConsentState({ analytics: true, marketing: true });
    first.analytics_storage = 'denied';
    expect(buildConsentState({ analytics: true, marketing: true }).analytics_storage).toBe('granted');
  });
});
