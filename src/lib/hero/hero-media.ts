// Pliki filmu w hero, wariant C1 „pas z kadrem” (public/media/hero/, kadr 3:1, duoton wypalony w pliku).
// Jedno źródło nazw i ścieżek dla znacznika <video> (HomeHero.astro), preloadu postera (Home.astro)
// i endpointu wideo (src/pages/video/hero/[name].mp4.ts).
// Film idzie przez endpoint /video/hero/…, bo statyczne pliki Workera nie odpowiadają 206 na Range (Safari tego wymaga).
export const HERO_POSTER = '/media/hero/hala-pas-3x1-poster.jpg';

/** Katalog plików statycznych z filmem; endpoint czyta je stąd przez binding ASSETS. */
export const HERO_ASSET_DIR = '/media/hero/';

/** Nazwy plików bez rozszerzenia; endpoint obsługuje tylko te. */
export const HERO_VIDEO_NAMES = ['hala-pas-3x1', 'hala-pas-3x1-2560'] as const;

function videoUrl(name: (typeof HERO_VIDEO_NAMES)[number]): string {
  return `/video/hero/${name}.mp4`;
}

// Przeglądarka bierze pierwsze pasujące źródło: duże ekrany i Retina dostają 2560 px, reszta 1920 px.
export const HERO_SOURCES = [
  {
    src: videoUrl('hala-pas-3x1-2560'),
    media: '(min-width: 1600px), (min-resolution: 2dppx) and (min-width: 1100px)',
  },
  { src: videoUrl('hala-pas-3x1'), media: undefined },
] as const;
