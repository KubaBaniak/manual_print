// Nawigacja klawiaturą we wzorcu WAI-ARIA tabs (roving tabindex), czysta funkcja.

/** Indeks karty po naciśnięciu klawisza albo null, gdy klawisz nie służy do nawigacji. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
