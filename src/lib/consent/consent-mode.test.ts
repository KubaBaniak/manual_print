import { describe, expect, it } from 'vitest';

import { buildConsentState } from './consent-mode';

const DENIED_ADS = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const;

describe('buildConsentState', () => {
  it('blocks analytics and ads without consent', () => {
    expect(buildConsentState({ analytics: false, marketing: false })).toEqual({
      analytics_storage: 'denied',
      ...DENIED_ADS,
      security_storage: 'granted',
    });
  });

  it('grants only analytics_storage for the analytics category', () => {
    expect(buildConsentState({ analytics: true, marketing: false })).toEqual({
      analytics_storage: 'granted',
      ...DENIED_ADS,
      security_storage: 'granted',
    });
  });

  it('grants all ad signals for marketing without analytics', () => {
    expect(buildConsentState({ analytics: false, marketing: true })).toEqual({
      analytics_storage: 'denied',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      security_storage: 'granted',
    });
  });

  it('grants everything when both categories are accepted', () => {
    expect(buildConsentState({ analytics: true, marketing: true })).toEqual({
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      security_storage: 'granted',
    });
  });
});
