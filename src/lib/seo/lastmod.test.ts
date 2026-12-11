import { describe, expect, it } from 'vitest';

import { contentSources, lastModified } from './lastmod';

describe('contentSources', () => {
  it('maps the home page per language, with the shared data it shows', () => {
    expect(contentSources('/')).toContain('src/content/strony/pl/home.yaml');
    expect(contentSources('/')).toContain('src/content/papiery');
    expect(contentSources('/')).toContain('src/content/global/firma.yaml');
    expect(contentSources('/de/')).toContain('src/content/strony/de/home.yaml');
    expect(contentSources('/de/')).toContain('src/content/uslugi/de');
  });

  it('counts the UI dictionary for pages whose titles live there', () => {
    expect(contentSources('/en/faq/')).toContain('src/i18n/ui/en.ts');
    expect(contentSources('/realizacje/')).toContain('src/i18n/ui/pl.ts');
  });

  it('maps a service page to its own file', () => {
    expect(contentSources('/en/offer/cmr-forms/')).toEqual(['src/content/uslugi/en/cmr-forms.mdoc']);
  });

  it('maps the offer list to the page text and the services', () => {
    expect(contentSources('/oferta/')).toEqual([
      'src/content/strony/pl/oferta.mdoc',
      'src/content/uslugi/pl',
    ]);
  });

  it('maps a job offer and translated route names', () => {
    expect(contentSources('/kariera/introligator/')).toEqual(['src/content/oferty-pracy/introligator.mdoc']);
    expect(contentSources('/de/ueber-uns/')?.[0]).toBe('src/content/strony/de/o-nas.mdoc');
  });

  it('returns undefined for unknown addresses', () => {
    expect(contentSources('/nie-ma/')).toBeUndefined();
    expect(contentSources('/oferta/a/b/')).toBeUndefined();
  });
});

describe('lastModified', () => {
  it('returns an ISO date for an existing content page', () => {
    expect(lastModified('/kontakt/')).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
