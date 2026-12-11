import { describe, expect, it } from 'vitest';

import { nbspHtml, nbspText } from './nbsp';

const N = ' ';

describe('nbspText', () => {
  it('binds single-letter words to the next word', () => {
    expect(nbspText('Druk w Jarocinie i okolicach, a także z nami')).toBe(
      `Druk w${N}Jarocinie i${N}okolicach, a${N}także z${N}nami`,
    );
  });

  it('handles capitals and text start', () => {
    expect(nbspText('A potem W domu')).toBe(`A${N}potem W${N}domu`);
  });

  it('leaves letters inside words and other single letters alone', () => {
    expect(nbspText('papier a4 kolor e mail ma ta')).toBe('papier a4 kolor e mail ma ta');
    expect(nbspText('format A4 oraz B5')).toBe('format A4 oraz B5');
  });
});

describe('nbspHtml', () => {
  function page(body: string, lang = 'pl'): string {
    return `<!doctype html><html lang="${lang}"><head><title>Druk w Polsce</title></head><body>${body}</body></html>`;
  }

  it('changes text nodes only', () => {
    const out = nbspHtml(page('<p class="a b" title="w domu">Druk w domu <b>i</b> w biurze</p>'));
    expect(out).toContain(`<p class="a b" title="w domu">Druk w${N}domu <b>i</b> w${N}biurze</p>`);
  });

  it('keeps head, script, style, svg, textarea, pre, comments and attributes with > untouched', () => {
    const body =
      '<script type="application/ld+json">{"a":"w domu i tu"}</script><style>a { b: w i }</style>' +
      '<svg><text>w domu</text></svg><textarea>w domu</textarea><pre>w domu</pre><!-- w domu -->' +
      '<img alt="w domu" data-x="a>b w c">';
    const out = nbspHtml(page(body));
    expect(out).toBe(page(body));
  });

  it('leaves React islands untouched, so hydration sees the same text', () => {
    const body = '<astro-island props="{}"><form><label>Krok 1 z 3</label></form></astro-island>';
    expect(nbspHtml(page(body))).toBe(page(body));
  });

  it('skips non-Polish pages', () => {
    const html = page('<p>Druk w domu</p>', 'en');
    expect(nbspHtml(html)).toBe(html);
  });
});
