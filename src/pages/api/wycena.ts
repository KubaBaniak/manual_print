/**
 * `POST /api/wycena/` — formularz wyceny (`multipart/form-data`): pole `dane` z JSON-em i opcjonalny
 * `plik`. Kolejność: Origin, rozmiar, walidacja, Turnstile, zapis pliku, wysyłka. Honeypot `website`
 * kończy się cichym sukcesem. W mailu jest link do pliku, jeśli został dołączony.
 */
import type { APIContext } from 'astro';

import { formatSpecRows, getProduct } from '@/lib/forms/products';
import { quoteSchema, type QuoteInput } from '@/lib/forms/schemas';
import type { AppEnv, EnvSource } from '@/lib/server/env';
import { getEnv } from '@/lib/server/env';
import {
  clientIp,
  exceedsContentLength,
  fieldErrors,
  hasHoneypot,
  isRecord,
  isSameOrigin,
  jsonError,
  jsonMethodNotAllowed,
  jsonOk,
  MAX_FORM_OVERHEAD_BYTES,
} from '@/lib/server/form-request';
import { buildQuoteMail, createMailProvider, type MailProvider } from '@/lib/server/mail';
import { verifyTurnstile } from '@/lib/server/turnstile';
import {
  buildFileUrl,
  createFileStore,
  MAX_UPLOAD_BYTES,
  saveUpload,
  type FileStore,
} from '@/lib/server/uploads';

export const prerender = false;

interface QuoteOptions {
  env?: EnvSource;
  mail?: MailProvider;
  store?: FileStore;
}

interface ReadQuoteSuccess {
  ok: true;
  form: FormData;
  body: Record<string, unknown>;
}

interface ReadQuoteFailure {
  ok: false;
  response: Response;
}

async function readForm(request: Request): Promise<FormData | null> {
  try {
    return await request.formData();
  } catch {
    return null;
  }
}

function readJsonField(form: FormData, name: string): Record<string, unknown> | null {
  const value = form.get(name);
  if (typeof value !== 'string') return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function readQuote(request: Request): Promise<ReadQuoteSuccess | ReadQuoteFailure> {
  const form = await readForm(request);
  if (!form) return { ok: false, response: jsonError('bad_request', 400) };
  const body = readJsonField(form, 'dane');
  if (!body) return { ok: false, response: jsonError('bad_request', 400) };
  return { ok: true, form, body };
}

/** Pusta kontrolka pliku (`size = 0`) to brak załącznika, nie błąd. */
function fileFrom(form: FormData): File | null {
  const value = form.get('plik');
  if (typeof value !== 'object' || value === null) return null;
  return value.size === 0 || value.name === '' ? null : value;
}

async function storeFile(store: FileStore, file: File): Promise<{ key?: string; error?: Response }> {
  if (file.size > MAX_UPLOAD_BYTES) return { error: jsonError('too_large', 413) };
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const saved = await saveUpload(store, { name: file.name, size: file.size, data });
    if (saved.ok) return { key: saved.key };
    if (saved.reason === 'too_large') return { error: jsonError('too_large', 413) };
    return { error: jsonError('validation', 422, { plik: 'file.type' }) };
  } catch {
    return { error: jsonError('upload', 502) };
  }
}

interface SendQuoteInput {
  data: QuoteInput;
  env: AppEnv;
  provider?: MailProvider;
  fileUrl?: string;
}

async function sendQuote(input: SendQuoteInput): Promise<void> {
  const { data, env, provider, fileUrl } = input;
  const rows = formatSpecRows(data.produkt, data.spec, 'pl');
  const productName = getProduct(data.produkt)?.name.pl ?? data.produkt;
  const message = buildQuoteMail({ ...data, produkt: productName, rows }, env, fileUrl);
  await (provider ?? createMailProvider(env)).send(message);
}

interface ProcessQuoteInput {
  request: Request;
  options: QuoteOptions;
  data: QuoteInput;
  form: FormData;
}

async function processQuote(input: ProcessQuoteInput): Promise<Response> {
  const { request, options, data, form } = input;
  const env = getEnv(options.env);
  const ip = clientIp(request);
  const challenge = await verifyTurnstile(data.turnstile, env.TURNSTILE_SECRET_KEY, { ip });
  if (!challenge) return jsonError('turnstile', 403);

  const store = options.store ?? createFileStore(env);
  const file = fileFrom(form);
  const uploaded = file ? await storeFile(store, file) : {};
  if (uploaded.error) return uploaded.error;

  const fileUrl = uploaded.key ? buildFileUrl(new URL(request.url).origin, uploaded.key) : undefined;
  try {
    await sendQuote({ data, env, provider: options.mail, fileUrl });
  } catch {
    console.error('Formularz wyceny: nie udało się wysłać wiadomości.');
    return jsonError('mail', 502);
  }
  return jsonOk();
}

export async function handleQuote(request: Request, options: QuoteOptions = {}): Promise<Response> {
  if (!isSameOrigin(request)) return jsonError('origin', 403);
  if (exceedsContentLength(request, MAX_UPLOAD_BYTES + MAX_FORM_OVERHEAD_BYTES)) {
    return jsonError('too_large', 413);
  }

  const read = await readQuote(request);
  if (!read.ok) return read.response;
  if (hasHoneypot(read.body)) return jsonOk();

  const parsed = quoteSchema.safeParse(read.body);
  if (!parsed.success) return jsonError('validation', 422, fieldErrors(parsed.error));

  return processQuote({
    request,
    options,
    data: parsed.data,
    form: read.form,
  });
}

export function POST(context: APIContext): Promise<Response> {
  return handleQuote(context.request);
}

export function GET(): Response {
  return jsonMethodNotAllowed();
}
