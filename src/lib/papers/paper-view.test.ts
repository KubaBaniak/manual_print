import { describe, expect, it } from 'vitest';

import { fanAngle } from '@/lib/papers/paper-view';

describe('fanAngle', () => {
  it('matches the mockup angles for six swatches', () => {
    expect([0, 1, 2, 3, 4, 5].map((index) => fanAngle(index, 6))).toEqual([-36, -22, -8, 6, 20, 34]);
  });
});
