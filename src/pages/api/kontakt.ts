/**
 * `POST /api/kontakt/` — szybki formularz kontaktowy (JSON). Kolejność: Origin, odczyt ciała
 * z limitem 32 KB, walidacja, Turnstile, wysyłka. Honeypot `website` kończy się cichym sukcesem.
 */
import type { APIContext } from 'astro';

import { contactSchema, type ContactInput } from '@/lib/forms/schemas';
import type { AppEnv, EnvSource } from '@/lib/server/env';
import { getEnv } from '@/lib/server/env';
import {
  bodyError,
  clientIp,
  fieldErrors,
  hasHoneypot,
  jsonError,
  jsonMethodNotAllowed,
  jsonOk,
  MAX_CONTACT_BYTES,
  parseJsonObject,
  readBodyLimited,
} from '@/lib/server/form-request';
import { buildContactMail, createMailProvider, type MailProvider } from '@/lib/server/mail';
import { guardRequest } from '@/lib/server/rate-limit';
import { isDevRuntime } from '@/lib/server/runtime';
import { verifyTurnstile } from '@/lib/server/turnstile';

export const prerender = false;

interface ContactOptions {
  env?: EnvSource;
  mail?: MailProvider;
  /** Wymusza tryb dev/prod w testach (domyślnie `import.meta.env.DEV`). */
  dev?: boolean;
}

interface SendContactInput {
  data: ContactInput;
  env: AppEnv;
  dev: boolean;
  provider?: MailProvider;
}

async function sendContact(input: SendContactInput): Promise<void> {
  const { data, env, dev, provider } = input;
  await (provider ?? createMailProvider(env, { dev })).send(buildContactMail(data, env));
}

export async function handleContact(request: Request, options: ContactOptions = {}): Promise<Response> {
  const dev = options.dev ?? isDevRuntime();
  const env = getEnv(options.env, { dev });
  const blocked = await guardRequest(request, env, dev);
  if (blocked) return blocked;

  const read = await readBodyLimited(request, MAX_CONTACT_BYTES);
  if (!read.ok) return bodyError(read);
  const body = parseJsonObject(read.data);
  if (!body) return jsonError('bad_request', 400);
  if (hasHoneypot(body)) return jsonOk();

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return jsonError('validation', 422, fieldErrors(parsed.error));

  const ip = clientIp(request);
  const challenge = await verifyTurnstile(parsed.data.turnstile, env.TURNSTILE_SECRET_KEY, { ip });
  if (!challenge) return jsonError('turnstile', 403);

  try {
    await sendContact({ data: parsed.data, env, dev, provider: options.mail });
  } catch {
    console.error('Formularz kontaktowy: wysyłka niedostępna (sprawdź konfigurację usług).');
    return jsonError('mail', 502);
  }
  return jsonOk();
}

export function POST(context: APIContext): Promise<Response> {
  return handleContact(context.request);
}

export function GET(): Response {
  return jsonMethodNotAllowed();
}
