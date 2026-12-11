import {
  type ProductConfig,
  numberField,
  option,
  same,
  selectField,
  t,
  textField,
} from '@/lib/forms/specs/shared';

export const inne: ProductConfig = {
  key: 'inne',
  name: t('Inny druk', 'Other print', 'Sonstiger Druck'),
  fields: [
    textField({
      id: 'co',
      label: t('Co drukujemy?', 'What are we printing?', 'Was drucken wir?'),
      default: '',
    }),
    textField({ id: 'format', label: t('Format', 'Format', 'Format'), default: 'A5' }),
    numberField({ id: 'naklad', label: t('Nakład', 'Print run', 'Auflage'), default: '1000' }),
    selectField({
      id: 'zadruk',
      label: t('Zadruk', 'Printing', 'Bedruckung'),
      default: 'black',
      options: [
        option('black', t('czarny', 'black', 'Schwarz')),
        option('cmyk', same('CMYK')),
        option('pantone', same('Pantone')),
      ],
    }),
  ],
};
