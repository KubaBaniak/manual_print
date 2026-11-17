// Ikona z zestawu makiety (te same dane co Icon.astro). Zawsze dekoracyjna (aria-hidden).
import type { ReactNode } from 'react';

import { ICONS, type IconName } from '@/components/ui/icons';

export function Icon({ name }: { name: IconName }): ReactNode {
  const icon = ICONS[name];
  return (
    <svg
      className="ico"
      viewBox={icon.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={icon.strokeWidth}
      strokeLinecap={icon.round ? 'round' : undefined}
      strokeLinejoin={icon.round ? 'round' : undefined}
      aria-hidden="true"
      focusable="false"
      // markup to wyłącznie statyczne dane z icons.ts; nigdy nie wstawiać tu treści od użytkownika
      dangerouslySetInnerHTML={{ __html: icon.markup }}
    />
  );
}
