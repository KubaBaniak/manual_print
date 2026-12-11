import { type ProductConfig, numberField, option, selectField, t } from '@/lib/forms/specs/shared';

export const cmr: ProductConfig = {
  key: 'cmr',
  name: t('Druki CMR', 'CMR forms', 'CMR-Frachtbriefe'),
  fields: [
    selectField({
      id: 'wariant',
      label: t('Wariant', 'Variant', 'Variante'),
      default: 'v1',
      options: [
        option('v1', t('1+4 · 20 kompletów / bloczek', '1+4 · 20 sets / pad', '1+4 · 20 Sätze / Block')),
        option('v2', t('1+3 · 25 kompletów / bloczek', '1+3 · 25 sets / pad', '1+3 · 25 Sätze / Block')),
      ],
    }),
    numberField({
      id: 'naklad',
      label: t('Liczba bloczków', 'Number of pads', 'Anzahl der Blöcke'),
      default: '50',
    }),
    selectField({
      id: 'nadruk',
      label: t('Nadruk firmowy', 'Company imprint', 'Firmeneindruck'),
      default: 'none',
      options: [
        option('none', t('bez nadruku (standard)', 'no imprint (standard)', 'ohne Aufdruck (Standard)')),
        option('data-logo', t('dane + logo', 'details + logo', 'Angaben + Logo')),
        option(
          'logo-watermark',
          t('logo w poddruku', 'logo as watermark', 'Logo als Wasserzeichen (Unterdruck)'),
        ),
        option(
          'fields-18',
          t(
            'pole 18 + opisy w wybranych językach',
            'field 18 + descriptions in languages',
            'Feld 18 + mehrsprachige Beschriftung',
          ),
        ),
      ],
    }),
    selectField({
      id: 'papier',
      label: t('Papier', 'Paper', 'Papier'),
      default: 'copy-color',
      options: [
        option(
          'copy-color',
          t('samokopiujący kolorowy', 'coloured carbonless paper', 'farbiges Selbstdurchschreibepapier'),
        ),
        option(
          'white-pantone',
          t('biały, kopie w Pantone', 'white, copies in Pantone', 'weiß, Kopien in Pantone'),
        ),
        option('white-cmyk', t('biały, CMYK', 'white, CMYK', 'weiß, CMYK')),
      ],
    }),
    selectField({
      id: 'numer',
      label: t('Numerowanie', 'Numbering', 'Nummerierung'),
      default: 'no',
      options: [option('no', t('nie', 'no', 'nein')), option('yes', t('tak', 'yes', 'ja'))],
    }),
    selectField({
      id: 'rewers',
      label: t('Zadruk rewersu', 'Printing on the reverse', 'Rückseitendruck'),
      default: 'no',
      options: [
        option('no', t('nie', 'no', 'nein')),
        option(
          'yes',
          t('tak (instrukcja)', 'yes (e.g. filling instructions)', 'ja (z. B. Ausfüllanleitung)'),
        ),
      ],
    }),
  ],
};
