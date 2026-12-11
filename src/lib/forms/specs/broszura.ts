import { type ProductConfig, numberField, option, same, selectField, t } from '@/lib/forms/specs/shared';

export const broszura: ProductConfig = {
  key: 'broszura',
  name: t('Instrukcja, broszura', 'Operating manual, booklet', 'Bedienungsanleitung, Broschüre'),
  fields: [
    selectField({
      id: 'format',
      label: t('Format po złożeniu', 'Format after folding', 'Format nach dem Falzen'),
      default: 'a5',
      options: [
        option('a5', same('A5 (148 × 210 mm)')),
        option('a4', same('A4 (210 × 297 mm)')),
        option('a6', same('A6 (105 × 148 mm)')),
        option('b5', same('B5 (176 × 250 mm)')),
        option('other', t('Inny', 'Other', 'Andere')),
      ],
    }),
    numberField({ id: 'strony', label: t('Liczba stron', 'Number of pages', 'Seitenzahl'), default: '48' }),
    numberField({ id: 'naklad', label: t('Nakład', 'Print run', 'Auflage'), default: '2000' }),
    selectField({
      id: 'srodek',
      label: t('Środek', 'Inner pages', 'Innenteil'),
      default: 'offset-80',
      options: [
        option('offset-80', same('offset 80 g/m²')),
        option('offset-60', same('offset 60 g/m²')),
        option('kreda-silk', t('kreda silk', 'silk-coated', 'Bilderdruck matt (silk)')),
        option('kreda-gloss', t('kreda gloss', 'gloss-coated', 'Bilderdruck glänzend (gloss)')),
      ],
    }),
    selectField({
      id: 'okladka',
      label: t('Okładka', 'Cover', 'Umschlag'),
      default: '200g',
      options: [
        option('200g', same('200 g/m²')),
        option('120g', same('120 g/m²')),
        option('140g', same('140 g/m²')),
        option('300g', same('300 g/m²')),
      ],
    }),
    selectField({
      id: 'zadruk',
      label: t('Zadruk', 'Printing', 'Bedruckung'),
      default: 'mono',
      options: [
        option('mono', t('czarny 1+1', 'black 1+1', 'Schwarz 1+1')),
        option('cmyk', same('CMYK 4+4')),
      ],
    }),
    selectField({
      id: 'oprawa',
      label: t('Oprawa', 'Binding', 'Bindung'),
      default: 'saddle',
      wide: true,
      options: [
        option('saddle', t('zeszytowa (drut)', 'saddle stitch (wire)', 'Rückstichheftung (Draht)')),
        option('perfect', t('klejona', 'perfect bound', 'Klebebindung')),
        option('spiral', t('spiralna', 'spiral', 'Spiralbindung')),
      ],
    }),
  ],
};
