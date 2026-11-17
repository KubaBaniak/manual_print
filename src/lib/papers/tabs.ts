// Nawigacja klawiaturą we wzorcu WAI-ARIA tabs (roving tabindex), czysta funkcja. Strzałki w górę i w dół zostają przeglądarce (przewijanie).

/** Indeks karty po naciśnięciu klawisza albo null, gdy klawisz nie służy do nawigacji. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count;
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
