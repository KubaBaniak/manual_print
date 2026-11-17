/**
 * Zmienne środowiskowe serwera (sekrety, adresy poczty, binding R2).
 *
 * W Cloudflare Workers bindings są dostępne tylko w runtime, przez moduł `cloudflare:workers`.
 * Statyczny import wywaliłby `npm run dev` (zwykły Node, bez workerd), dlatego moduł ładujemy
 * dynamicznie na starcie i połykamy błąd, gdy go nie ma. `getEnv(source)` można też podać źródło
 * wprost (testy, endpoint z własnym env) — wtedy ma ono pierwszeństwo.
 */

export interface AppEnv {
  MAIL_PROVIDER: string;
  MAIL_TO: string;
  MAIL_FROM: string;
  TURNSTILE_SECRET_KEY: string;
  PUBLIC_TURNSTILE_SITE_KEY: string;
  UPLOADS?: unknown;
}

export type EnvSource = Record<string, unknown>;

const DEFAULT_MAIL_PROVIDER = 'dev';
const WORKERS_MODULE = 'cloudflare:workers';

function isSource(value: unknown): value is EnvSource {
  return typeof value === 'object' && value !== null;
}

/** Dev/test: `process.env` bywa niedostępny (Worker bez nodejs_compat), więc czytamy go ostrożnie. */
function processSource(): EnvSource {
  const runtime = (globalThis as { process?: { env?: unknown } }).process;
  return isSource(runtime?.env) ? runtime.env : {};
}

/** Dev/build: Vite wstawia tu zmienne z `.env`; w Workerze import.meta.env nie istnieje. */
function importMetaSource(): EnvSource {
  const env: unknown = import.meta.env;
  return isSource(env) ? env : {};
}

/** Prod: bindings Workera (`env` z `cloudflare:workers`). Brak modułu w dev to nie błąd. */
async function loadRuntimeSource(): Promise<EnvSource> {
  try {
    const workers: unknown = await import(/* @vite-ignore */ WORKERS_MODULE);
    const env = isSource(workers) ? workers.env : undefined;
    return isSource(env) ? env : {};
  } catch {
    return {};
  }
}

const runtimeSource = await loadRuntimeSource();

function readString(source: EnvSource, key: string, fallback: string = ''): string {
  const value = source[key];
  return typeof value === 'string' ? value.trim() : fallback;
}

/** Scalone źródła: jawne > runtime Workera > process.env > import.meta.env. */
function mergedSource(source?: EnvSource): EnvSource {
  return { ...importMetaSource(), ...processSource(), ...runtimeSource, ...source };
}

/** Zmienne serwera. `source` (opcjonalny) nadpisuje wykryte środowisko — używane w testach. */
export function getEnv(source?: EnvSource): AppEnv {
  const merged = mergedSource(source);
  const env: AppEnv = {
    MAIL_PROVIDER: readString(merged, 'MAIL_PROVIDER', DEFAULT_MAIL_PROVIDER),
    MAIL_TO: readString(merged, 'MAIL_TO'),
    MAIL_FROM: readString(merged, 'MAIL_FROM'),
    TURNSTILE_SECRET_KEY: readString(merged, 'TURNSTILE_SECRET_KEY'),
    PUBLIC_TURNSTILE_SITE_KEY: readString(merged, 'PUBLIC_TURNSTILE_SITE_KEY'),
  };
  if (merged.UPLOADS !== undefined) env.UPLOADS = merged.UPLOADS;
  return env;
}
