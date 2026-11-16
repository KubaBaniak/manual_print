import { describe, expect, it } from 'vitest';

import { easeToward, pinProgress } from '@/lib/history/history-pin';

describe('pinProgress', () => {
  it('is clamped to 0..1', () => {
    expect(pinProgress(-50, 1000)).toBe(0);
    expect(pinProgress(250, 1000)).toBe(0.25);
    expect(pinProgress(1500, 1000)).toBe(1);
  });

  it('is 0 when there is nothing to scroll', () => {
    expect(pinProgress(100, 0)).toBe(0);
  });
});

describe('easeToward', () => {
  it('moves part of the way and then lands exactly on the target', () => {
    const first = easeToward(0, 1);
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(1);
    let value = first;
    for (let step = 0; step < 100; step += 1) value = easeToward(value, 1);
    expect(value).toBe(1);
  });
});
