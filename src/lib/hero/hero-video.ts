// Film w hero strony głównej (HomeHero.astro): start bez dźwięku tylko, gdy wolno (bez prefers-reduced-motion i Save-Data),
// pauza poza ekranem (IntersectionObserver) i w ukrytej karcie. Bez przycisku pauzy (decyzja z 10.12.2026,
// docs/plan/hero-zanik-decyzje.md). Zwraca funkcję sprzątającą, choć strona statyczna jej nie potrzebuje.
import { shouldPlay } from '@/lib/hero/hero-video-state';

interface NavigatorWithConnection extends Navigator {
  connection?: { saveData?: boolean };
}

function prefersSaveData(): boolean {
  return (navigator as NavigatorWithConnection).connection?.saveData === true;
}

/** Przeglądarki pozwalają odtwarzać bez kliknięcia tylko wyciszone wideo inline. */
function muteForAutoplay(video: HTMLVideoElement): void {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
}

export function initHeroVideo(video: HTMLVideoElement): () => void {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = prefersSaveData();
  let inView = true;

  muteForAutoplay(video);

  function sync(): void {
    const play = shouldPlay({
      pageVisible: document.visibilityState === 'visible',
      inView,
      reducedMotion: reduceMotion.matches,
      saveData,
    });
    // Np. iOS w trybie oszczędzania energii blokuje autoodtwarzanie: wtedy zostaje poster.
    if (play && video.paused) video.play().catch(() => {});
    else if (!play && !video.paused) video.pause();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      sync();
    },
    { threshold: 0.1 },
  );
  observer.observe(video);

  document.addEventListener('visibilitychange', sync);
  reduceMotion.addEventListener('change', sync);
  sync();

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    reduceMotion.removeEventListener('change', sync);
  };
}
