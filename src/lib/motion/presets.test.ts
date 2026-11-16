import { describe, expect, it } from 'vitest';

import { getPreset, PRESETS } from '@/lib/motion/presets';

describe('getPreset', () => {
  it('returns every known preset', () => {
    for (const name of Object.keys(PRESETS))
      expect(getPreset(name)).toBe(PRESETS[name as keyof typeof PRESETS]);
  });

  it('ignores unknown, empty and prototype names', () => {
    for (const name of ['nope', '', 'toString', '__proto__', null, undefined]) {
      expect(getPreset(name)).toBeUndefined();
    }
  });

  it('only scroll presets have a trigger start; fade runs on load', () => {
    expect(getPreset('fade')?.start).toBeUndefined();
    expect(getPreset('wipe')?.start).toBe('top 92%');
  });
});
