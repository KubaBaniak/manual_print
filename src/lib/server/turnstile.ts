// Weryfikacja Cloudflare Turnstile po stronie serwera. Zamknięte przy błędzie (fail closed).
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export interface TurnstileOptions {
  /** Adres IP klienta przekazywany jako remoteip (opcjonalny). */
  ip?: string;
  /** Wstrzykiwany fetch dla testów. */
  fetch?: FetchLike;
}

function isSuccessBody(body: unknown): boolean {
  return (
    typeof body === 'object' &&
    body !== null &&
    'success' in body &&
    (body as { success: unknown }).success === true
  );
}

export async function verifyTurnstile(
  token: string,
  secret: string,
  options: TurnstileOptions = {},
): Promise<boolean> {
  if (!token || !secret) return false;
  const send = options.fetch ?? fetch;
  const body = new URLSearchParams({ secret, response: token });
  if (options.ip) body.set('remoteip', options.ip);
  try {
    const response = await send(SITEVERIFY_URL, {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
    });
    if (response.status !== 200) return false;
    return isSuccessBody(await response.json());
  } catch {
    return false;
  }
}
