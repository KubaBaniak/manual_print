// Presety animacji z makiety wariantu 6, wybierane atrybutem data-a="…".
export type PresetName = 'wipe' | 'lines' | 'stagger' | 'rise' | 'fade';

export interface Preset {
  /** Co animujemy: sam element, jego dzieci albo linie tekstu (SplitText). */
  target: 'self' | 'children' | 'lines';
  /** Parametry gsap.from (bez scrollTrigger). */
  from: gsap.TweenVars;
  /** Początek ScrollTriggera; brak = animacja startuje od razu po załadowaniu strony. */
  start?: string;
}

export const PRESETS: Record<PresetName, Preset> = {
  wipe: { target: 'self', from: { scaleX: 0, duration: 1.1, ease: 'power2.inOut' }, start: 'top 92%' },
  lines: {
    target: 'lines',
    from: { yPercent: 105, duration: 0.9, ease: 'power4.out', stagger: 0.08 },
    start: 'top 88%',
  },
  stagger: {
    target: 'children',
    from: { y: 36, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09 },
    start: 'top 85%',
  },
  rise: {
    target: 'self',
    from: { y: 50, rotate: -1.5, opacity: 0, duration: 1, ease: 'power3.out' },
    start: 'top 85%',
  },
  fade: {
    target: 'self',
    from: { y: 18, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08, delay: 0.1 },
  },
};

/** Zwraca preset dla wartości data-a albo undefined, gdy nazwa jest nieznana. */
export function getPreset(name: string | null | undefined): Preset | undefined {
  if (name === null || name === undefined || !Object.hasOwn(PRESETS, name)) return undefined;
  return PRESETS[name as PresetName];
}
