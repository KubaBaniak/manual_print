import { describe, expect, it } from 'vitest';

import { axisPosition, bandSpan, isTickOn, tickSize } from '@/lib/papers/gsm-axis';

describe('axisPosition', () => {
  it('puts the ends of the scale inside the padding', () => {
    expect(axisPosition(50)).toBeCloseTo(3);
    expect(axisPosition(450)).toBeCloseTo(97);
  });

  it('is logarithmic: equal ratios give equal distances', () => {
    expect(axisPosition(100) - axisPosition(50)).toBeCloseTo(axisPosition(200) - axisPosition(100));
  });

  it('matches the mockup formula for 120 g/m2', () => {
    expect(axisPosition(120)).toBeCloseTo(3 + (94 * Math.log(2.4)) / Math.log(9));
  });
});

describe('bandSpan', () => {
  it('starts at the lower bound and ends at the upper one', () => {
    const { left, width } = bandSpan({ from: 120, to: 300 });
    expect(left).toBeCloseTo(axisPosition(120));
    expect(left + width).toBeCloseTo(axisPosition(300));
  });
});

describe('tickSize', () => {
  it('grows with weight', () => {
    expect(tickSize(50)).toEqual({ thickness: 1.9, length: 32 });
    expect(tickSize(450)).toEqual({ thickness: 9.2, length: 112 });
  });
});

describe('isTickOn', () => {
  it('includes both ends of the range', () => {
    const range = { from: 120, to: 300 };
    expect([100, 120, 200, 300, 450].map((gsm) => isTickOn(gsm, range))).toEqual([
      false,
      true,
      true,
      true,
      false,
    ]);
  });

  it('is off without a range', () => {
    expect(isTickOn(60, null)).toBe(false);
  });
});
