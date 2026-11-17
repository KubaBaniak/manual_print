// Krok 1 (płyta C): wybór produktu kartami-radio. Kliknięcie myszą lub palcem od razu przechodzi dalej,
// zmiana strzałkami z klawiatury nie (jak w makiecie): rozróżnia to znacznik czasu ostatniego `pointerdown`.
import { Fragment, useRef, type ReactNode } from 'react';

import { Icon } from '@/components/islands/parts/Icon';
import type { IconName } from '@/components/ui/icons';
import type { Lang } from '@/i18n/routes';
import { getProduct } from '@/lib/forms/products';
import { PRODUCT_KEYS, type ProductKey } from '@/lib/forms/specs/shared';

const PRODUCT_ICONS: Record<ProductKey, IconName> = {
  broszura: 'magnifier',
  falc: 'guillotine',
  cmr: 'cmr',
  opak: 'box',
  inne: 'ink',
};

/** Okno, w którym zmiana wyboru liczy się jako kliknięcie wskaźnikiem (ms, jak w makiecie). */
const POINTER_WINDOW = 1200;

function isRecent(at: number): boolean {
  return Date.now() - at < POINTER_WINDOW;
}

interface ProductStepProps {
  active: boolean;
  produkt: ProductKey;
  lang: Lang;
  legend: string;
  /** `byPointer`: wybór myszą/palcem (przejście do kroku 2). */
  onSelect: (key: ProductKey, byPointer: boolean) => void;
}

export function ProductStep({ active, produkt, lang, legend, onSelect }: ProductStepProps): ReactNode {
  const pointerAt = useRef(0);

  return (
    <fieldset className="step" data-step="1" hidden={!active}>
      <legend tabIndex={-1}>{legend}</legend>
      <div
        className="prod"
        onPointerDown={() => {
          pointerAt.current = Date.now();
        }}
      >
        {PRODUCT_KEYS.map((key) => (
          <Fragment key={key}>
            <input
              type="radio"
              name="produkt"
              id={`p-${key}`}
              value={key}
              checked={produkt === key}
              onChange={() => onSelect(key, isRecent(pointerAt.current))}
            />
            <label
              htmlFor={`p-${key}`}
              onClick={() => {
                // Kliknięcie w już zaznaczony produkt nie wywołuje `change`, a też ma przejść dalej.
                if (produkt === key && isRecent(pointerAt.current)) onSelect(key, true);
              }}
            >
              <Icon name={PRODUCT_ICONS[key]} />
              {getProduct(key)?.name[lang] ?? key}
            </label>
          </Fragment>
        ))}
      </div>
    </fieldset>
  );
}
