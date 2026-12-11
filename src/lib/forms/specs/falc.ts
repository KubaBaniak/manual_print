import { type ProductConfig, numberField, option, same, selectField, t } from '@/lib/forms/specs/shared';

export const falc: ProductConfig = {
  key: 'falc',
  name: t('Instrukcja falcowana', 'Folded operating manual', 'Gefalzte Anleitung'),
  fields: [
    selectField({
      id: 'format',
      label: t('Format po złożeniu', 'Format after folding', 'Format nach dem Falzen'),
      default: 'a6',
      options: [
        option('a6', same('A6 (105 × 148 mm)')),
        option('a5', same('A5 (148 × 210 mm)')),
        option('dl', same('DL (99 × 210 mm)')),
        option('other', t('Inny', 'Other', 'Andere')),
      ],
    }),
    selectField({
      id: 'arkusz',
      label: t('Format arkusza', 'Sheet format', 'Bogenformat'),
      default: 'a3',
      options: [
        option('a3', same('A3')),
        option('a2', same('A2')),
        option('a4', same('A4')),
        option('other', t('Inny', 'Other', 'Andere')),
      ],
    }),
    numberField({ id: 'naklad', label: t('Nakład', 'Print run', 'Auflage'), default: '5000' }),
    selectField({
      id: 'papier',
      label: t('Papier', 'Paper', 'Papier'),
      default: 'offset-60',
      options: [
        option('offset-60', same('offset 60 g/m²')),
        option('offset-50', same('offset 50 g/m²')),
        option('offset-80', same('offset 80 g/m²')),
      ],
    }),
    selectField({
      id: 'zadruk',
      label: t('Zadruk', 'Printing', 'Bedruckung'),
      default: 'mono',
      options: [
        option('mono', t('czarny 1+1', 'black 1+1', 'Schwarz 1+1')),
        option('grayscale', t('skala szarości', 'greyscale', 'Graustufen')),
        option('cmyk', same('CMYK 4+4')),
      ],
    }),
    selectField({
      id: 'falc',
      label: t('Falcowanie', 'Folding', 'Falzung'),
      default: 'client',
      options: [
        option('client', t('wg wzoru klienta', 'to customer template', 'nach Kundenvorlage')),
        option('accordion', t('harmonijkowe', 'accordion', 'Zickzackfalz')),
        option('cross', t('krzyżowe', 'cross fold', 'Kreuzfalz')),
      ],
    }),
  ],
};
