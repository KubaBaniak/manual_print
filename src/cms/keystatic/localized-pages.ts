// Strony o stałej strukturze: singleton na każdy język.
// Ścieżka: src/content/strony/<lang>/<nazwa>.(yaml|mdoc) → 3 katalogi do src/.
import { fields, singleton, type ComponentSchema } from '@keystatic/core';

import { perLanguage, richTextField, seoFields, stringList } from './fields';
import { homeFields } from './home';

const DEPTH = 3;

interface PageOptions<N extends string> {
  name: N;
  label: string;
  schema: Record<string, ComponentSchema>;
  /** Markdoc body (stored as .mdoc) in addition to the fields. */
  withBody?: boolean;
}

function page<N extends string>({ name, label, schema, withBody = false }: PageOptions<N>) {
  return perLanguage(name, (lang) =>
    singleton({
      label: `${label} (${lang.toUpperCase()})`,
      path: `src/content/strony/${lang}/${name}`,
      ...(withBody ? { format: { contentField: 'tresc' } } : {}),
      schema: {
        ...schema,
        seo: seoFields(name, DEPTH),
        ...(withBody ? { tresc: richTextField('Treść', `strony/${name}`, DEPTH) } : {}),
      },
    }),
  );
}

const lead = fields.text({ label: 'Wstęp', multiline: true });

export const home = page({ name: 'home', label: 'Strona główna', schema: homeFields });

export const oferta = page({
  name: 'oferta',
  label: 'Oferta (strona zbiorcza)',
  schema: { lead },
  withBody: true,
});

export const przygotowanie = page({
  name: 'przygotowanie-plikow',
  label: 'Przygotowanie plików',
  withBody: true,
  schema: {
    lead,
    wymagania: fields.array(
      fields.object({
        parametr: fields.text({ label: 'Parametr (np. „Spady”)' }),
        wartosc: fields.text({ label: 'Wartość (np. „3 mm”)' }),
        wyjasnienie: fields.text({ label: 'Wyjaśnienie', multiline: true }),
      }),
      {
        label: 'Wymagania techniczne',
        itemLabel: (item) => `${item.fields.parametr.value}: ${item.fields.wartosc.value}`,
      },
    ),
    powodyOdrzucenia: stringList('Najczęstsze powody odrzucenia pliku', 'Powód'),
    doPobrania: fields.array(
      fields.object({
        nazwa: fields.text({ label: 'Nazwa' }),
        plik: fields.file({ label: 'Plik', directory: 'public/pliki', publicPath: '/pliki/' }),
      }),
      { label: 'Pliki do pobrania (szablony, profile ICC)', itemLabel: (item) => item.fields.nazwa.value },
    ),
  },
});

export const oNas = page({ name: 'o-nas', label: 'O nas', schema: { lead }, withBody: true });

export const kariera = page({
  name: 'kariera',
  label: 'Kariera (strona)',
  schema: { lead, brakOfert: fields.text({ label: 'Tekst gdy brak ofert', multiline: true }) },
});

export const kontakt = page({
  name: 'kontakt',
  label: 'Kontakt',
  schema: {
    lead,
    klauzulaFormularza: fields.text({ label: 'Klauzula RODO pod formularzem', multiline: true }),
  },
});

export const polityka = page({
  name: 'polityka-prywatnosci',
  label: 'Polityka prywatności',
  schema: {},
  withBody: true,
});
