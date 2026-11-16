import { describe, expect, it } from 'vitest';

import type { Offset } from '@/lib/hero/misregistration-math';
import { createTilt } from '@/lib/hero/tilt';

function setup(angle = 0) {
  const offsets: Offset[] = [];
  const state = createTilt(
    (offset) => offsets.push(offset),
    () => angle,
  );
  return { state, offsets };
}

describe('createTilt handler', () => {
  it('ignores samples with null values (desktop browsers)', () => {
    const { state, offsets } = setup();
    state.handler({ gamma: null, beta: 10 });
    state.handler({ gamma: 5, beta: null });
    expect(offsets).toEqual([]);
    expect(state.hasSignal).toBe(false);
    expect(state.base).toBeNull();
  });

  it('captures the first real sample as baseline and reports offsets from it', () => {
    const { state, offsets } = setup();
    state.handler({ gamma: 10, beta: 40 });
    state.handler({ gamma: 22.5, beta: 40 });
    expect(state.hasSignal).toBe(true);
    expect(state.base).toEqual({ gamma: 10, beta: 40 });
    expect(offsets[0]).toEqual({ x: 0, y: 0 });
    expect(offsets[1]?.x).toBeCloseTo(0.5);
  });

  it('captures a new baseline after a reset', () => {
    const { state, offsets } = setup();
    state.handler({ gamma: 0, beta: 0 });
    state.base = null;
    state.handler({ gamma: 20, beta: 0 });
    expect(offsets[1]).toEqual({ x: 0, y: 0 });
  });

  it('maps axes by screen angle', () => {
    const { state, offsets } = setup(90);
    state.handler({ gamma: 0, beta: 0 });
    state.handler({ gamma: 0, beta: 12.5 });
    expect(offsets[1]?.x).toBeCloseTo(0.5);
    expect(offsets[1]?.y).toBeCloseTo(0);
  });
});
