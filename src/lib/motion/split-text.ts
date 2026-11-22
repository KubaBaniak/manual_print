import type { SplitText } from 'gsap/SplitText';

type SplitTextClass = typeof SplitText;

let splitTextLoader: Promise<SplitTextClass> | undefined;

/**
 * SplitText (osobny chunk) ładujemy dopiero, gdy strona ma nagłówek `lines`.
 * Oba importy startują naraz, więc SplitText pobiera się równolegle z gsap, a nie za nim.
 */
export function loadSplitText(): Promise<SplitTextClass> {
  splitTextLoader ??= Promise.all([import('gsap'), import('gsap/SplitText')]).then(
    ([{ gsap }, { SplitText: Plugin }]) => {
      gsap.registerPlugin(Plugin);
      return Plugin;
    },
  );
  return splitTextLoader;
}

/** Startuje pobieranie SplitText od razu przy starcie animacji, ale tylko gdy jest co dzielić na linie. */
export function prefetchSplitText(): void {
  if (document.querySelector('[data-a="lines"]') === null) return;
  loadSplitText().catch(() => undefined);
}
