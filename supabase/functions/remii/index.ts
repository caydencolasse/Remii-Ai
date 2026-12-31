// The Remii server. The only place that holds the OpenAI key.
//
// Secret, set in Supabase under Edge Functions > Secrets:
//   OPENAI_API_KEY   required
//   OPENAI_MODEL     optional, defaults to DEFAULT_MODEL below
//
// Every action needs a signed-in user. Nothing sent here is stored: no
// questions, answers, audio or files. Only a daily count per user is kept.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { extractText, getDocumentProxy } from 'npm:unpdf@1.9.1';
import {
  buildEventsRequest, buildRequest, parseCatalogue, parseEvents, parseReply, readChatBody, readEventsBody, readOutput, readVisited, type Product,
} from './logic.ts';

const DEFAULT_MODEL = 'gpt-6.2-sol';
const TRANSCRIBE_MODEL = 'gpt-transcribe';
const LIMITS: Record<string, { user: number; all: number }> = {
  chat: { user: 150, all: 600 },
  transcribe: { user: 100, all: 400 },
  extract: { user: 30, all: 200 },
  // Each one runs several paid web searches, so the limit is low.
  events: { user: 6, all: 60 },
};
const MAX_UPLOAD = 10 * 1024 * 1024;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-remii-action',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const fail = (status: number, error: string) => json(status, { error });

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let shop: { at: number; products: Product[] } = { at: 0, products: [] };
async function catalogue(): Promise<Product[]> {
  if (Date.now() - shop.at < 3600_000) return shop.products;
  try {
    const res = await fetch('https://resqme.com/products.json?limit=250', { signal: AbortSignal.timeout(5000) });
    if (res.ok) shop = { at: Date.now(), products: parseCatalogue(await res.json()) };
  } catch (e) {
    console.error('Catalogue unavailable', String(e));
  }
  return shop.products;
}

async function openai(path: string, init: RequestInit): Promise<unknown> {
  const res = await fetch(`https://api.openai.com/v1/${path}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}` },
    signal: AbortSignal.timeout(90_000),
  });
  if (res.ok) return res.json();
  const detail = await res.json().catch(() => ({}));
  const code = detail?.error?.code ?? detail?.error?.type ?? '';
  console.error('OpenAI refused', res.status, code, detail?.error?.message);
  if (res.status === 401) throw new Error('openai_key');
  if (code === 'insufficient_quota') throw new Error('openai_credit');
  throw new Error('openai');
}

async function upload(req: Request): Promise<File | null> {
  if (Number(req.headers.get('content-length') ?? 0) > MAX_UPLOAD + 10_000) return null;
  const file = (await req.formData()).get('file');
  return file instanceof File && file.size > 0 && file.size <= MAX_UPLOAD ? file : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail(405, 'method');

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /i, '');
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return fail(401, 'sign_in');

  const action = req.headers.get('x-remii-action') ?? '';
  try {
    if (action === 'status') return json(200, { ai: Boolean(Deno.env.get('OPENAI_API_KEY')) });
    if (action === 'delete_account') {
      const { error } = await admin.auth.admin.deleteUser(user.id);
      return error ? fail(500, 'server') : json(200, { ok: true });
    }

    const limit = LIMITS[action];
    if (!limit) return fail(400, 'action');
    if (action !== 'extract' && !Deno.env.get('OPENAI_API_KEY')) return fail(503, 'no_key');
    const { data: quota, error } = await admin.rpc('consume_quota', {
      p_user: user.id, p_kind: action, p_user_limit: limit.user, p_global_limit: limit.all,
    });
    if (error) throw error;
    if (quota !== 'ok') return fail(429, 'limit');

    if (action === 'chat') {
      const body = readChatBody(await req.json().catch(() => null));
      if (!body) return fail(400, 'body');
      const products = await catalogue();
      const result = await openai('responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildRequest(body, products, Deno.env.get('OPENAI_MODEL') || DEFAULT_MODEL)),
      });
      const { text, sources } = readOutput(result);
      return json(200, parseReply(text, products, sources));
    }

    if (action === 'events') {
      const body = readEventsBody(await req.json().catch(() => null));
      if (!body) return fail(400, 'body');
      const result = await openai('responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildEventsRequest(body, Deno.env.get('OPENAI_MODEL') || DEFAULT_MODEL)),
      });
      const events = parseEvents(readOutput(result).text, readVisited(result), body.today);
      const { usage, output } = result as { usage?: { input_tokens: number; output_tokens: number }; output?: { type: string }[] };
      // What a lookup costs. Never the town or the events.
      console.log('events', events.length, 'searches', output?.filter((o) => o.type === 'web_search_call').length, 'tokens', usage?.input_tokens, usage?.output_tokens);
      return json(200, { events });
    }

    const file = await upload(req);
    if (!file) return fail(413, 'file');
    if (action === 'transcribe') {
      const form = new FormData();
      form.append('model', TRANSCRIBE_MODEL);
      form.append('file', file, file.name || 'speech.m4a');
      const result = await openai('audio/transcriptions', { method: 'POST', body: form }) as { text?: string };
      return json(200, { text: result.text ?? '' });
    }
    // extract: read a PDF's text and hand it back. The file is not kept.
    const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    return json(200, { pages: totalPages, text: text.slice(0, 500) });
  } catch (e) {
    const code = e instanceof Error ? e.message : '';
    console.error(action, code);
    return fail(502, code.startsWith('openai') ? code : 'server');
  }
});
