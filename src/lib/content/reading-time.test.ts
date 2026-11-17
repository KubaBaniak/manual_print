import { describe, expect, it } from 'vitest';

import { readingMinutes } from '@/lib/content/reading-time';

describe('readingMinutes', () => {
  it('returns at least one minute for empty or missing text', () => {
    expect(readingMinutes(undefined)).toBe(1);
    expect(readingMinutes('')).toBe(1);
  });

  it('rounds words / 200 to whole minutes', () => {
    expect(readingMinutes('słowo '.repeat(200))).toBe(1);
    expect(readingMinutes('słowo '.repeat(900))).toBe(5);
  });
});
