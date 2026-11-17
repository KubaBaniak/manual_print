/**
 * Szerokości srcset bez powiększania: tylko te mniejsze od oryginału plus sam oryginał
 * (zdjęcia z CMS bywają małe, np. 886 px, a powiększony wariant byłby tylko cięższy i nieostry).
 */
export function imageWidths(original: number, candidates: readonly number[]): number[] {
  const smaller = candidates.filter((width) => width < original);
  return [...new Set([...smaller, original])].sort((a, b) => a - b);
}
