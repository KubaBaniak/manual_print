import { describe, expect, it } from 'vitest';

import { type PlaybackState, shouldPlay } from '@/lib/hero/hero-video-state';

const base: PlaybackState = { pageVisible: true, inView: true, reducedMotion: false, saveData: false };

describe('shouldPlay', () => {
  it('gra domyślnie, gdy film jest widoczny', () => {
    expect(shouldPlay(base)).toBe(true);
  });

  it('nie startuje przy prefers-reduced-motion ani Save-Data', () => {
    expect(shouldPlay({ ...base, reducedMotion: true })).toBe(false);
    expect(shouldPlay({ ...base, saveData: true })).toBe(false);
  });

  it('pauzuje poza ekranem i w ukrytej karcie', () => {
    expect(shouldPlay({ ...base, inView: false })).toBe(false);
    expect(shouldPlay({ ...base, pageVisible: false })).toBe(false);
  });
});
