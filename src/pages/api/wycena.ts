/**
 * `POST /api/wycena/` — formularz wyceny (`multipart/form-data`): pole `dane` z JSON-em i opcjonalny
 * `plik`. Kolejność: Origin, odczyt ciała z limitem 20 MB, walidacja, Turnstile, zapis pliku,
 * wysyłka. Honeypot `website` kończy się cichym sukcesem. W mailu jest link do pliku, jeśli jest.
 */
import type { APIContext } from 'astro';

import { formatSpecRows, getProduct } from '@/lib/forms/products';
import { quoteSchema, type QuoteInput } from '@/lib/forms/schemas';
import type { AppEnv, EnvSource } from '@/lib/server/env';
import { getEnv } from '@/lib/server/env';
import {
  bodyError,
  clientIp,
  fieldErrors,
  hasHoneypot,
  isRecord,
  jsonError,
  jsonMethodNotAllowed,
  jsonOk,
  MAX_JSON_FIELD_BYTES,
  parseFormData,
  readBodyLimited,
} from '@/lib/server/form-request';
import { buildQuoteMail, createMailProvider, type MailProvider } from '@/lib/server/mail';
import { guardRequest } from '@/lib/server/rate-limit';
import { isDevRuntime } from '@/lib/server/runtime';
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
  /** Wymusza tryb dev/prod w testach (domyślnie `import.meta.env.DEV`). */
  dev?: boolean;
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

type JsonFieldResult =
  { ok: true; value: Record<string, unknown> } | { ok: false; reason: 'bad_request' | 'too_large' };

function readJsonField(form: FormData, name: string): JsonFieldResult {
  const raw = form.get(name);
  if (typeof raw !== 'string') return { ok: false, reason: 'bad_request' };
  if (new TextEncoder().encode(raw).byteLength > MAX_JSON_FIELD_BYTES) {
    return { ok: false, reason: 'too_large' };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? { ok: true, value: parsed } : { ok: false, reason: 'bad_request' };
  } catch {
    return { ok: false, reason: 'bad_request' };
  }
}

/** Zapas na granice multipart i nagłówki części, żeby plik tuż poniżej limitu nie przekraczał limitu całego body. */
const MULTIPART_OVERHEAD_BYTES = 16 * 1024;

async function readQuote(request: Request): Promise<ReadQuoteSuccess | ReadQuoteFailure> {
  const raw = await readBodyLimited(
    request,
    MAX_UPLOAD_BYTES + MAX_JSON_FIELD_BYTES + MULTIPART_OVERHEAD_BYTES,
  );
  if (!raw.ok) return { ok: false, response: bodyError(raw) };
  const form = await parseFormData(raw.data, request.headers.get('content-type'));
  if (!form) return { ok: false, response: jsonError('bad_request', 400) };
  const body = readJsonField(form, 'dane');
  if (!body.ok) {
    return {
      ok: false,
      response: jsonError(body.reason, body.reason === 'too_large' ? 413 : 400),
    };
  }
  return { ok: true, form, body: body.value };
}

/** Pusta kontrolka pliku (`size = 0`) to brak załącznika, nie błąd. */
function fileFrom(form: FormData): File | null {
  const value = form.get('plik');
  if (typeof value !== 'object' || value === null) return null;
  return value.size === 0 || value.name === '' ? null : value;
}

async function storeFile(store: FileStore, file: File): Promise<{ key?: string; error?: Response }> {
  try {
    const saved = await saveUpload(store, file);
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
  dev: boolean;
  provider?: MailProvider;
  fileUrl?: string;
}

async function sendQuote(input: SendQuoteInput): Promise<void> {
  const { data, env, dev, provider, fileUrl } = input;
  const rows = formatSpecRows(data.produkt, data.spec, 'pl');
  const productName = getProduct(data.produkt)?.name.pl ?? data.produkt;
  const message = buildQuoteMail({ ...data, produkt: productName, rows }, env, fileUrl);
  await (provider ?? createMailProvider(env, { dev })).send(message);
}

interface ProcessQuoteInput {
  request: Request;
  options: QuoteOptions;
  data: QuoteInput;
  form: FormData;
}

async function processQuote(input: ProcessQuoteInput): Promise<Response> {
  const { request, options, data, form } = input;
  const dev = options.dev ?? isDevRuntime();
  const env = getEnv(options.env, { dev });
  const ip = clientIp(request);
  const challenge = await verifyTurnstile(data.turnstile, env.TURNSTILE_SECRET_KEY, { ip });
  if (!challenge) return jsonError('turnstile', 403);

  let store: FileStore;
  try {
    store = options.store ?? createFileStore(env, { dev });
  } catch {
    console.error('Formularz wyceny: magazyn plików niedostępny (sprawdź konfigurację usług).');
    return jsonError('upload', 502);
  }

  const file = fileFrom(form);
  const uploaded = file ? await storeFile(store, file) : {};
  if (uploaded.error) return uploaded.error;

  const fileUrl = uploaded.key ? buildFileUrl(new URL(request.url).origin, uploaded.key) : undefined;
  try {
    await sendQuote({ data, env, dev, provider: options.mail, fileUrl });
  } catch {
    console.error('Formularz wyceny: wysyłka niedostępna (sprawdź konfigurację usług).');
    // Plik bez maila z linkiem jest osierocony: usuwamy go (błąd sprzątania nie zmienia odpowiedzi).
    if (uploaded.key) await store.delete(uploaded.key).catch(() => undefined);
    return jsonError('mail', 502);
  }
  return jsonOk();
}

export async function handleQuote(request: Request, options: QuoteOptions = {}): Promise<Response> {
  const dev = options.dev ?? isDevRuntime();
  const blocked = await guardRequest(request, getEnv(options.env, { dev }), dev);
  if (blocked) return blocked;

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
