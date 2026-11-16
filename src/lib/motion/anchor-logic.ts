/** Czysta logika przewijania do kotwic (bez DOM-u poza typami), testowana osobno. */

export const FALLBACK_OFFSET = 0;
/** Odstęp pod przyklejonym nagłówkiem; ta sama wartość co w scroll-padding-top (global.css). */
export const HEADER_GAP = 8;
const MIN_DURATION = 1;
const MAX_DURATION = 1.6;
const FULL_DURATION_DISTANCE = 3000;

export interface ClickInfo {
  button: number;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}

export interface LinkInfo {
  href: string;
  hasSkipAttribute: boolean;
  target: string | null;
  download: boolean;
}

export interface PageLocation {
  origin: string;
  pathname: string;
  search: string;
}

export function isPlainClick(event: ClickInfo): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  return !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);
}

function isSkippedLink(link: LinkInfo): boolean {
  return link.hasSkipAttribute || link.download || (link.target !== null && link.target !== '_self');
}

/** Zwraca id celu (bez #) dla linku do tej samej strony albo null, gdy link nie kwalifikuje się. */
export function resolveAnchorId(link: LinkInfo, current: PageLocation): string | null {
  if (isSkippedLink(link)) return null;
  let url: URL;
  try {
    url = new URL(link.href, current.origin + current.pathname + current.search);
  } catch {
    return null;
  }
  if (url.origin !== current.origin || url.pathname !== current.pathname) return null;
  if (url.search !== current.search || url.hash.length < 2) return null;
  try {
    return decodeURIComponent(url.hash.slice(1));
  } catch {
    return null;
  }
}

/** Czas przewijania rośnie z dystansem od 1 s do 1,6 s (limit). */
export function scrollDuration(distance: number): number {
  const ratio = Math.min(Math.abs(distance) / FULL_DURATION_DISTANCE, 1);
  return MIN_DURATION + (MAX_DURATION - MIN_DURATION) * ratio;
}

export interface LatestTracker {
  /** Rejestruje nowe przewinięcie i zwraca jego token. */
  begin: () => number;
  /** Czy token należy do ostatnio rozpoczętego przewinięcia. */
  isLatest: (token: number) => boolean;
}

/** Licznik pokoleń: tylko ostatnie przewinięcie może zakończyć się zmianą hasha i fokusa. */
export function createLatestTracker(): LatestTracker {
  let current = 0;
  return {
    begin: () => ++current,
    isLatest: (token) => token === current,
  };
}
