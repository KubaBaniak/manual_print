import { describe, expect, it } from 'vitest';

import { imageWidths } from '@/lib/content/image-widths';

describe('imageWidths', () => {
  it('drops candidates wider than the original and adds the original', () => {
    expect(imageWidths(886, [480, 720, 960, 1280])).toEqual([480, 720, 886]);
  });

  it('does not duplicate an original equal to a candidate', () => {
    expect(imageWidths(720, [480, 720, 960])).toEqual([480, 720]);
  });

  it('returns only the original when every candidate is wider', () => {
    expect(imageWidths(300, [480, 720])).toEqual([300]);
  });
});
