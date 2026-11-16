// Zestaw ikon z makiety wariantu 6 (design/makiety/wariant-6.html, sprite <symbol id="i-…">).
// Kolor akcentu z makiety (var(--c)) to var(--color-cyan) w naszych tokenach.
// Nazwa → id w makiecie: magnifier=i-lupa, pantone=i-pantone, guillotine=i-gilotyna,
// rollers=i-walki, ink=i-farba, densitometer=i-densy, box=i-box, cmr=i-cmr, registration=i-reg.

export interface IconDef {
  viewBox: string;
  /** Wnętrze <svg>: kształty bez atrybutów obrysu (te ustawia Icon.astro). */
  markup: string;
  strokeWidth: number;
  /** Zaokrąglone końce i łączenia linii (wszystkie ikony poza znacznikiem pasowania). */
  round: boolean;
}

const ACCENT = 'style="fill:var(--color-cyan);stroke:currentColor"';

export const ICONS = {
  magnifier: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup:
      '<circle cx="13" cy="13" r="8.5"/><circle cx="13" cy="13" r="3.2" style="fill:var(--color-cyan);stroke:none"/><path d="M19.2 19.2 27 27"/><path d="M13 6.5v1.8M13 17.7v1.8M6.5 13h1.8M17.7 13h1.8"/>',
  },
  pantone: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<rect x="6" y="4" width="7" height="22" rx="1.5"/><path d="M13 9.5 18.6 5.8a1.5 1.5 0 0 1 2 .5l6.8 11.3a1.5 1.5 0 0 1-.5 2L13 27"/><path d="M13 17.5l5.4-3.1"/><rect x="6" y="4" width="7" height="6" rx="1.5" ${ACCENT}/><circle cx="9.5" cy="22.5" r="1.2"/>`,
  },
  guillotine: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<path d="M4 25h24M6 25v3M26 25v3"/><path d="M7 4v17M25 4v17M7 4h18"/><path d="M8.5 8h15l-15 6z"/><rect x="10" y="18" width="12" height="3" ${ACCENT}/><path d="M7 21h18"/>`,
  },
  rollers: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<circle cx="11" cy="12" r="6" ${ACCENT}/><circle cx="21" cy="21" r="6"/><circle cx="11" cy="12" r="1.2" style="fill:currentColor"/><circle cx="21" cy="21" r="1.2" style="fill:currentColor"/><path d="M3 28h26"/>`,
  },
  ink: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<path d="M7 14h18v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M6 14h20M10 14v-1.5h12V14"/><path d="M16 3.5c-2.2 2.6-3.2 4.2-3.2 5.6a3.2 3.2 0 0 0 6.4 0c0-1.4-1-3-3.2-5.6z" ${ACCENT}/><path d="M11 19h10"/>`,
  },
  densitometer: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<rect x="9" y="3" width="14" height="22" rx="3"/><rect x="12" y="6.5" width="8" height="5" rx=".8"/><path d="M13 9h1.5M16 9h3"/><circle cx="16" cy="17" r="2"/><path d="M13 25v2.5h6V25"/><rect x="6" y="27.5" width="20" height="2" ${ACCENT}/>`,
  },
  box: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<path d="M5 11.5 16 16l11-4.5"/><path d="M5 11.5V23l11 5 11-5V11.5"/><path d="M16 16v12"/><path d="M5 11.5 9.5 6 20.5 10.5 16 16z" ${ACCENT}/><path d="M27 11.5 22.5 6l-2 4.5"/><path d="M19 21.5l5-2"/>`,
  },
  cmr: {
    viewBox: '0 0 32 32',
    strokeWidth: 1.5,
    round: true,
    markup: `<path d="M9 5h16v22H9z"/><path d="M7 7v22h16"/><path d="M12 10h10M12 13.5h10M12 17h6"/><rect x="18" y="20" width="4.5" height="4" ${ACCENT}/>`,
  },
  registration: {
    viewBox: '0 0 20 20',
    strokeWidth: 1.2,
    round: false,
    markup: '<circle cx="10" cy="10" r="5"/><path d="M10 0v20M0 10h20"/>',
  },
} as const satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;
