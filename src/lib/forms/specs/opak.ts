import {
  type ProductConfig,
  numberField,
  option,
  same,
  selectField,
  t,
  textField,
} from '@/lib/forms/specs/shared';

export const opak: ProductConfig = {
  key: 'opak',
  name: t('Opakowanie', 'Packaging', 'Verpackung'),
  fields: [
    selectField({
      id: 'typ',
      label: t('Rodzaj', 'Type', 'Art'),
      default: 'box',
      options: [
        option('box', t('pudełko składane', 'folding carton', 'Faltschachtel')),
        option('hanger', t('zawieszka', 'hang tag', 'Anhänger')),
        option('other', t('inne', 'other', 'sonstige')),
      ],
    }),
    textField({
      id: 'wymiar',
      label: t('Wymiar (mm)', 'Dimensions (mm)', 'Abmessung (mm)'),
      default: '120 × 80 × 40',
    }),
    numberField({ id: 'naklad', label: t('Nakład', 'Print run', 'Auflage'), default: '3000' }),
    selectField({
      id: 'karton',
      label: t('Karton', 'Boxboard', 'Karton'),
      default: 'white',
      options: [
        option('white', t('biały spód', 'white back', 'weiße Rückseite')),
        option('cream', t('kremowy spód', 'cream back', 'cremefarbene Rückseite')),
        option('grey', t('szary spód', 'grey back', 'graue Rückseite')),
      ],
    }),
    selectField({
      id: 'zadruk',
      label: t('Zadruk', 'Printing', 'Bedruckung'),
      default: 'cmyk',
      options: [
        option('cmyk', same('CMYK')),
        option('cmyk-pantone', same('CMYK + Pantone')),
        option('cmyk-metallic', t('CMYK + metalizowane', 'CMYK + metallic', 'CMYK + Metallic')),
      ],
    }),
    selectField({
      id: 'uszl',
      label: t('Uszlachetnienie', 'Finishing', 'Veredelung'),
      default: 'varnish',
      options: [
        option('varnish', t('lakier dyspersyjny', 'dispersion varnish', 'Dispersionslack')),
        option('soft-touch', t('folia soft-touch', 'soft-touch film', 'Soft-Touch-Folie')),
        option('spot-varnish', t('lakier wybiórczy', 'spot varnish', 'Partiallack')),
        option('hot-stamping', t('hot-stamping', 'hot-foil stamping', 'Heißfolienprägung')),
        option('embossing', t('tłoczenie', 'embossing', 'Prägung')),
        option('none', t('bez', 'none', 'keine')),
      ],
    }),
  ],
};
