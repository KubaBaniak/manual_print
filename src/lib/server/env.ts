/**
 * Zmienne środowiskowe serwera (sekrety, adresy poczty, binding R2).
 *
 * W Cloudflare Workers bindings są dostępne tylko w runtime, przez moduł `cloudflare:workers`.
 * Statyczny import wywaliłby `npm run dev` (zwykły Node, bez workerd), dlatego moduł ładujemy
 * dynamicznie na starcie i połykamy błąd, gdy go nie ma. `getEnv(source)` można też podać źródło
 * wprost (testy, endpoint z własnym env) — wtedy ma ono pierwszeństwo.
 */

import { isDevRuntime } from '@/lib/server/runtime';

export interface AppEnv {
  MAIL_PROVIDER: string;
  MAIL_TO: string;
  MAIL_FROM: string;
  RESEND_API_KEY: string;
  TURNSTILE_SECRET_KEY: string;
  PUBLIC_TURNSTILE_SITE_KEY: string;
  ALLOW_DEV_SERVICES: string;
  UPLOADS?: unknown;
  /** Binding limitu zgłoszeń (Workers Rate Limiting), opcjonalny. */
  FORM_LIMITER?: unknown;
  /** Binding plików statycznych Workera (film w hero czytany przez src/pages/video/hero/[name].mp4.ts). */
  ASSETS?: unknown;
}

export type EnvSource = Record<string, unknown>;

export interface EnvOptions {
  /** Wymusza tryb dev/prod w testach (domyślnie `import.meta.env.DEV`). */
  dev?: boolean;
}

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

/**
 * Dev: wartości z Vite. `import.meta.env.DEV` jest w buildzie stałą `false`, więc Rollup usuwa
 * gałąź z obiektem — do `dist/server` nie trafiają żadne wartości env (nawet te z `wrangler.jsonc`).
 */
function importMetaSource(): EnvSource {
  if (!import.meta.env.DEV) return {};
  return {
    MAIL_PROVIDER: import.meta.env.MAIL_PROVIDER,
    MAIL_TO: import.meta.env.MAIL_TO,
    MAIL_FROM: import.meta.env.MAIL_FROM,
    RESEND_API_KEY: import.meta.env.RESEND_API_KEY,
    TURNSTILE_SECRET_KEY: import.meta.env.TURNSTILE_SECRET_KEY,
    PUBLIC_TURNSTILE_SITE_KEY: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY,
    ALLOW_DEV_SERVICES: import.meta.env.ALLOW_DEV_SERVICES,
  };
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
export function getEnv(source?: EnvSource, options: EnvOptions = {}): AppEnv {
  const dev = options.dev ?? isDevRuntime();
  const merged = mergedSource(source);
  const env: AppEnv = {
    MAIL_PROVIDER: readString(merged, 'MAIL_PROVIDER', dev ? DEFAULT_MAIL_PROVIDER : ''),
    MAIL_TO: readString(merged, 'MAIL_TO'),
    MAIL_FROM: readString(merged, 'MAIL_FROM'),
    RESEND_API_KEY: readString(merged, 'RESEND_API_KEY'),
    TURNSTILE_SECRET_KEY: readString(merged, 'TURNSTILE_SECRET_KEY'),
    PUBLIC_TURNSTILE_SITE_KEY: readString(merged, 'PUBLIC_TURNSTILE_SITE_KEY'),
    ALLOW_DEV_SERVICES: readString(merged, 'ALLOW_DEV_SERVICES'),
  };
  if (merged.UPLOADS !== undefined) env.UPLOADS = merged.UPLOADS;
  if (merged.FORM_LIMITER !== undefined) env.FORM_LIMITER = merged.FORM_LIMITER;
  if (merged.ASSETS !== undefined) env.ASSETS = merged.ASSETS;
  return env;
}
