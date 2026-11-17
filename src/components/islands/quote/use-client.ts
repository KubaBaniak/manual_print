// Wartości dostępne tylko w przeglądarce, bez rozjazdu z HTML-em z buildu: przy hydracji React używa
// wartości „serwerowej”, a zaraz potem renderuje ponownie z przeglądarkową.
import { useSyncExternalStore } from 'react';

function noop(): void {}

function subscribe(): () => void {
  return noop;
}

/** `false` w HTML z buildu i podczas hydracji, potem `true`. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/** Dzisiejsza data w czasie lokalnym (YYYY-MM-DD). */
function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Dzisiejsza data do atrybutu `min` pola terminu (`undefined` w HTML z buildu, który by się zestarzał). */
export function useToday(): string | undefined {
  return useSyncExternalStore(subscribe, todayIso, () => undefined);
}
