import { describe, expect, it } from 'vitest';

import { ICONS, type IconName } from '@/components/ui/icons';

const names = Object.keys(ICONS) as IconName[];

describe('ICONS', () => {
  it('ma komplet ikon z makiety', () => {
    expect(names).toHaveLength(9);
  });

  it.each(names)('%s ma viewBox, kształty i grubość linii', (name) => {
    const icon = ICONS[name];
    expect(icon.viewBox).toMatch(/^0 0 \d+ \d+$/);
    expect(icon.markup).toMatch(/<(path|circle|rect)\b/);
    expect(icon.strokeWidth).toBeGreaterThan(0);
  });
});
