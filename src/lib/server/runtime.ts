/**
 * Rozpoznanie środowiska uruchomienia i furtka dla usług deweloperskich w deployu podglądowym.
 *
 * `ALLOW_DEV_SERVICES=1` ustawia WYŁĄCZNIE podgląd przez `wrangler deploy --var`; nie ma go
 * w `wrangler.jsonc`, więc produkcyjny Worker bez tej zmiennej odrzuca dostawcę `dev` i brak R2.
 */
export function isDevRuntime(): boolean {
  return import.meta.env.DEV === true;
}

export interface DevServicesEnv {
  ALLOW_DEV_SERVICES?: string;
}

/** Dev/testy zawsze; poza nimi tylko jawne `ALLOW_DEV_SERVICES=1`. */
export function devServicesAllowed(env: DevServicesEnv, dev = isDevRuntime()): boolean {
  return dev || env.ALLOW_DEV_SERVICES?.trim() === '1';
}
