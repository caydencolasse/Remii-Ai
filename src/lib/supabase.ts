import 'expo-sqlite/localStorage/install';

import { createClient, type Session } from '@supabase/supabase-js';
import { fetch as expoFetch } from 'expo/fetch';
import { AppState, Platform } from 'react-native';
import { useEffect, useState } from 'react';

import type { ChatBody, EventsBody, LocalEvent, ServerReply } from '../../supabase/functions/remii/logic';
import { ServerError } from '@/lib/answer';

// Both values are public by design. The database's access rules protect the
// data, and the OpenAI key exists only on the server.
const URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://nqoepnqedeaqlawcggmo.supabase.co';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_cwXTxIHS4KKLYseEFjeJKw_wKzf9PLT';

export const supabase = createClient(URL, KEY, {
  auth: { storage: globalThis.localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}

/** `undefined` while loading, then the session or null. */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

type ServerAction = 'chat' | 'transcribe' | 'extract' | 'events' | 'status' | 'delete_account';

async function call<T>(action: ServerAction, body?: string | FormData, timeout = 90_000): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new ServerError('sign_in');
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeout);
  const res = await expoFetch(`${URL}/functions/v1/remii`, {
    method: 'POST',
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${data.session.access_token}`,
      'x-remii-action': action,
      ...(typeof body === 'string' ? { 'Content-Type': 'application/json' } : {}),
    },
    body,
    signal: abort.signal,
  }).finally(() => clearTimeout(timer));
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const code = json && typeof json === 'object' && 'error' in json ? String(json.error) : res.status === 401 ? 'sign_in' : 'server';
    throw new ServerError(code);
  }
  return json as T;
}

const withFile = (file: Blob, name: string) => {
  const form = new FormData();
  form.append('file', file, name);
  return form;
};

export const server = {
  chat: (body: ChatBody) => call<ServerReply>('chat', JSON.stringify(body)),
  transcribe: async (file: Blob) => (await call<{ text: string }>('transcribe', withFile(file, 'speech.m4a'))).text,
  extractPdf: (file: Blob, name: string) => call<{ pages: number; text: string[] }>('extract', withFile(file, name)),
  events: async (body: EventsBody) => (await call<{ events: LocalEvent[] }>('events', JSON.stringify(body), 120_000)).events,
  status: () => call<{ ai: boolean }>('status', undefined, 10_000),
  deleteAccount: () => call<{ ok: true }>('delete_account'),
};
