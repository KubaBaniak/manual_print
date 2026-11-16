import { describe, expect, it } from 'vitest';

import { flowProgress, stationOn } from '@/lib/motion/process-flow';

describe('flowProgress', () => {
  it('is 0 before the block reaches the start line and 1 after the end line', () => {
    expect(flowProgress(900, 400, 1000)).toBe(0);
    expect(flowProgress(-1000, 400, 1000)).toBe(1);
  });

  it('grows while scrolling', () => {
    expect(flowProgress(300, 400, 1000)).toBeGreaterThan(flowProgress(500, 400, 1000));
  });
});

describe('stationOn', () => {
  it('turns stations on in order', () => {
    expect(stationOn(0, 5, 0)).toBe(true);
    expect(stationOn(2, 5, 0.4)).toBe(false);
    expect(stationOn(2, 5, 0.5)).toBe(true);
    expect(stationOn(4, 5, 1)).toBe(true);
  });
});
