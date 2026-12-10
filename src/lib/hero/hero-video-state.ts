// Decyzja, czy film w hero ma grać (czysta funkcja, testowana w hero-video-state.test.ts).
// Ukryta karta lub film poza ekranem zawsze pauzują; prefers-reduced-motion i Save-Data blokują start.

export interface PlaybackState {
  pageVisible: boolean;
  inView: boolean;
  reducedMotion: boolean;
  saveData: boolean;
}

export function shouldPlay(state: PlaybackState): boolean {
  if (!state.pageVisible || !state.inView) return false;
  return !state.reducedMotion && !state.saveData;
}
