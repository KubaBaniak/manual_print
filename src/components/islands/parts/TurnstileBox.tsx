// Kontener widżetu Turnstile. Stan i logikę trzyma `useTurnstile`; ten komponent tylko podaje węzeł DOM.
import type { ReactNode, RefObject } from 'react';

interface TurnstileBoxProps {
  containerRef: RefObject<HTMLDivElement | null>;
  label: string;
}

export function TurnstileBox({ containerRef, label }: TurnstileBoxProps): ReactNode {
  return <div ref={containerRef} className="turnstile-box" role="group" aria-label={label} />;
}
