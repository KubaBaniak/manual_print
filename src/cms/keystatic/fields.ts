// Wspólne pola panelu Keystatic. Etykiety są po polsku, bo widzi je klient.
import { fields } from '@keystatic/core';

import { SERVICE_ICONS } from '@/cms/offer-options';
import { LANGS, type Lang } from '@/i18n/routes';

/** Creates three config entries: `${key}_pl`, `${key}_en`, `${key}_de`. */
export function perLanguage<K extends string, T>(key: K, make: (lang: Lang) => T): Record<`${K}_${Lang}`, T> {
  return Object.fromEntries(LANGS.map((lang) => [`${key}_${lang}`, make(lang)])) as Record<`${K}_${Lang}`, T>;
}

interface LocalizedOptions {
  multiline?: boolean;
  optional?: boolean;
}

/** Short text in three languages; PL required unless optional, EN/DE fall back to PL. */
export function localizedText(label: string, { multiline, optional }: LocalizedOptions = {}) {
  return fields.object(
    {
      pl: fields.text({ label: 'PL', multiline, validation: { isRequired: !optional } }),
      en: fields.text({ label: 'EN', multiline }),
      de: fields.text({ label: 'DE', multiline }),
    },
    { label, layout: [4, 4, 4] },
  );
}

interface ImageOptions {
  label: string;
  /** Folder under src/assets/images. */
  dir: string;
  /** Number of folders between the content file and src/ (the stored path is relative). */
  depth: number;
  required?: boolean;
  description?: string;
}

/** Image optimised by Astro (src/assets). */
export function imageField({ label, dir, depth, required = false, description }: ImageOptions) {
  return fields.image({
    label,
    description,
    directory: `src/assets/images/${dir}`,
    publicPath: `${'../'.repeat(depth)}assets/images/${dir}/`,
    validation: { isRequired: required },
  });
}

export function seoFields(dir: string, depth: number) {
  return fields.object(
    {
      title: fields.text({
        label: 'Tytuł w Google',
        description: 'Puste = tytuł strony. Najlepiej do ~60 znaków.',
        validation: { length: { max: 70 } },
      }),
      description: fields.text({
        label: 'Opis w Google',
        multiline: true,
        validation: { length: { max: 170 } },
      }),
      ogImage: imageField({ label: 'Obrazek do udostępnień (1200×630)', dir: `og/${dir}`, depth }),
      noindex: fields.checkbox({ label: 'Ukryj przed wyszukiwarkami', defaultValue: false }),
    },
    { label: 'SEO' },
  );
}

export const translationKeyField = fields.text({
  label: 'Klucz tłumaczenia',
  description:
    'Ten sam we wszystkich wersjach językowych tego samego tekstu (np. „cmr”). Łączy przełącznik języka i hreflang.',
  validation: {
    isRequired: true,
    pattern: { regex: /^[a-z0-9-]+$/, message: 'małe litery, cyfry, myślniki' },
  },
});

export const orderField = fields.integer({ label: 'Kolejność', defaultValue: 100 });

const SERVICE_ICON_LABELS: Record<(typeof SERVICE_ICONS)[number], string> = {
  magnifier: 'Lupa poligraficzna',
  cmr: 'Dokument CMR',
  box: 'Pudełko',
  pantone: 'Wzornik Pantone',
  guillotine: 'Gilotyna',
  rollers: 'Wałki farbowe',
  ink: 'Farba',
  densitometer: 'Densytometr',
};

export const SERVICE_ICON_OPTIONS = SERVICE_ICONS.map((value) => ({
  label: SERVICE_ICON_LABELS[value],
  value,
}));

export function specRowsField(label = 'Specyfikacja techniczna') {
  return fields.array(
    fields.object({
      parametr: fields.text({ label: 'Parametr', validation: { isRequired: true } }),
      wartosc: fields.text({ label: 'Wartość', validation: { isRequired: true } }),
    }),
    { label, itemLabel: (item) => `${item.fields.parametr.value}: ${item.fields.wartosc.value}` },
  );
}

/** Markdoc body; `depth` as in imageField. */
export function richTextField(label: string, imageDir: string, depth: number) {
  return fields.markdoc({
    label,
    options: {
      image: {
        directory: `src/assets/images/${imageDir}`,
        publicPath: `${'../'.repeat(depth)}assets/images/${imageDir}/`,
      },
    },
  });
}

export function stringList(label: string, itemLabel: string) {
  return fields.array(fields.text({ label: itemLabel }), { label, itemLabel: (item) => item.value });
}
