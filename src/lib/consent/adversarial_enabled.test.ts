/* eslint-disable unicorn/filename-case -- adversarial_* filenames are required by the task */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { consentEnabledFromEnv } from './enabled';

interface EnvFlags {
  gtmId?: string;
  demo?: string;
  noindex?: string;
}

function withEnv(flags: EnvFlags): boolean {
  if (flags.gtmId === undefined) vi.stubEnv('PUBLIC_GTM_ID', '');
  else vi.stubEnv('PUBLIC_GTM_ID', flags.gtmId);
  if (flags.demo === undefined) vi.stubEnv('PUBLIC_CONSENT_DEMO', '');
  else vi.stubEnv('PUBLIC_CONSENT_DEMO', flags.demo);
  if (flags.noindex === undefined) vi.stubEnv('PUBLIC_NOINDEX', '');
  else vi.stubEnv('PUBLIC_NOINDEX', flags.noindex);
  return consentEnabledFromEnv();
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('consentEnabledFromEnv', () => {
  it('is disabled when no env flag is set', () => {
    expect(withEnv({})).toBe(false);
  });

  it('is enabled when a GTM id is present', () => {
    expect(withEnv({ gtmId: 'GTM-ABC1234' })).toBe(true);
  });

  it('is disabled when PUBLIC_NOINDEX=1 even with a GTM id', () => {
    expect(withEnv({ gtmId: 'GTM-ABC1234', noindex: '1' })).toBe(false);
  });

  it('is enabled by demo mode without a GTM id', () => {
    expect(withEnv({ demo: '1' })).toBe(true);
  });

  it('lets demo mode override PUBLIC_NOINDEX=1', () => {
    expect(withEnv({ demo: '1', noindex: '1' })).toBe(true);
  });

  it('does not treat the string "0" as demo mode', () => {
    expect(withEnv({ demo: '0' })).toBe(false);
  });

  it('does not treat the string "true" as demo mode', () => {
    expect(withEnv({ demo: 'true' })).toBe(false);
  });

  it('does not treat the string "true" as PUBLIC_NOINDEX', () => {
    expect(withEnv({ gtmId: 'GTM-ABC1234', noindex: 'true' })).toBe(true);
  });

  it('treats a whitespace-only GTM id as absent', () => {
    expect(withEnv({ gtmId: '   ' })).toBe(false);
  });

  it('treats an empty GTM id as absent', () => {
    expect(withEnv({ gtmId: '' })).toBe(false);
  });
});
