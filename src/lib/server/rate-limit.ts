/**
 * Limit zgłoszeń na adres IP (binding Workera `FORM_LIMITER`, reguła w `wrangler.jsonc`).
 * Działa jako drugi próg obok Turnstile i honeypota. Brak bindingu (dev, testy) albo błąd
 * usługi limitu NIE blokuje formularza: dostępność formularza jest ważniejsza niż limit.
 * Licznik Cloudflare jest przybliżony i lokalny dla lokalizacji, więc to ochrona przed zalewem,
 * nie dokładny licznik.
 */

import { clientIp, isSameOrigin, jsonError } from '@/lib/server/form-request';

interface Limiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

function isLimiter(value: unknown): value is Limiter {
  return (
    typeof value === 'object' && value !== null && typeof (value as { limit?: unknown }).limit === 'function'
  );
}

/** `true`, gdy ten adres przekroczył limit. */
export async function isRateLimited(limiter: unknown, request: Request): Promise<boolean> {
  const key = clientIp(request);
  if (!isLimiter(limiter) || !key) return false;
  try {
    const { success } = await limiter.limit({ key });
    return !success;
  } catch {
    return false;
  }
}

/** Wspólny początek endpointów formularzy: Origin, potem limit. Zwraca gotową odpowiedź albo `null`. */
export async function guardRequest(
  request: Request,
  env: { FORM_LIMITER?: unknown },
  dev: boolean,
): Promise<Response | null> {
  if (!isSameOrigin(request, dev)) return jsonError('origin', 403);
  if (await isRateLimited(env.FORM_LIMITER, request)) return jsonError('rate_limited', 429);
  return null;
}
