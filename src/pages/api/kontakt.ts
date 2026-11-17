/**
 * `POST /api/kontakt/` — szybki formularz kontaktowy (JSON). Kolejność: Origin, rozmiar, walidacja,
 * Turnstile, wysyłka. Honeypot `website` kończy się cichym sukcesem, bez wysyłki.
 */
import type { APIContext } from 'astro';

import { contactSchema, type ContactInput } from '@/lib/forms/schemas';
import type { AppEnv, EnvSource } from '@/lib/server/env';
import { getEnv } from '@/lib/server/env';
import {
  clientIp,
  exceedsContentLength,
  fieldErrors,
  hasHoneypot,
  isSameOrigin,
  jsonError,
  jsonMethodNotAllowed,
  jsonOk,
  MAX_JSON_BYTES,
  readJsonObject,
} from '@/lib/server/form-request';
import { buildContactMail, createMailProvider, type MailProvider } from '@/lib/server/mail';
import { verifyTurnstile } from '@/lib/server/turnstile';

export const prerender = false;

interface ContactOptions {
  env?: EnvSource;
  mail?: MailProvider;
}

async function sendContact(data: ContactInput, env: AppEnv, custom?: MailProvider): Promise<void> {
  const provider = custom ?? createMailProvider(env);
  await provider.send(buildContactMail(data, env));
}

export async function handleContact(request: Request, options: ContactOptions = {}): Promise<Response> {
  if (!isSameOrigin(request)) return jsonError('origin', 403);
  if (exceedsContentLength(request, MAX_JSON_BYTES)) return jsonError('too_large', 413);

  const body = await readJsonObject(request);
  if (!body) return jsonError('bad_request', 400);
  if (hasHoneypot(body)) return jsonOk();

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return jsonError('validation', 422, fieldErrors(parsed.error));

  const env = getEnv(options.env);
  const ip = clientIp(request);
  const challenge = await verifyTurnstile(parsed.data.turnstile, env.TURNSTILE_SECRET_KEY, { ip });
  if (!challenge) return jsonError('turnstile', 403);

  try {
    await sendContact(parsed.data, env, options.mail);
  } catch {
    console.error('Formularz kontaktowy: nie udało się wysłać wiadomości.');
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
