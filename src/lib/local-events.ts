import type { LocalEvent as ServerEvent } from '../../supabase/functions/remii/logic';
import { ServerError } from '@/lib/answer';
import { getValue, setValue } from '@/lib/store/kv';
import { server } from '@/lib/supabase';
import { formatDay, localNow } from '@/lib/time';

export type LocalEvent = ServerEvent & { id: string };
type Saved = { town: string; at: number; items: LocalEvent[] };

const HOUR = 3_600_000;
/** Every check costs money on the server, so opening Briefing checks once a day and pulling down at most once an hour. */
const MAX_AGE = { open: 24 * HOUR, pull: HOUR };

const PROBLEM: Record<string, string> = {
  sign_in: 'Sign in to see local events. Remii looks them up online. Then pull down here.',
  no_key: 'Local events are not switched on yet. The OpenAI key still has to be added to the Remii server.',
  limit: "Today's limit for looking up local events has been reached.",
  openai_credit: 'Local events have stopped. The OpenAI account behind Remii is out of credit.',
};

const today = () => localNow().slice(0, 10);
const day = (d: string) => new Date(`${d}T00:00:00`).getTime();

/** The saved list for this town, without events that are over. Null if it was never looked up. */
export function getLocalEvents(town: string): Saved | null {
  const saved = getValue<Saved | null>('localEvents', null);
  if (!saved || saved.town !== town) return null;
  return { ...saved, items: saved.items.filter((e) => e.end >= today()) };
}

export function eventDay(e: Pick<LocalEvent, 'start' | 'end' | 'time'>, now = Date.now()): string {
  const from = formatDay(day(e.start), now);
  const days = e.end === e.start ? from : day(e.start) <= now ? `Until ${formatDay(day(e.end), now).replace(/^To/, 'to')}` : `${from} to ${formatDay(day(e.end), now)}`;
  return e.time ? `${days}, ${e.time}` : days;
}

let running: { town: string; result: Promise<string | null> } | null = null;

/** Looks up events if the saved list is old. Returns what went wrong, in words, or null. */
export function refreshLocalEvents(town: string, how: keyof typeof MAX_AGE): Promise<string | null> {
  if (running?.town === town) return running.result;
  const saved = getLocalEvents(town);
  if (saved && Date.now() - saved.at < MAX_AGE[how]) return Promise.resolve(null);
  const result = server.events({ town, today: today() }).then((events) => {
    setValue('localEvents', { town, at: Date.now(), items: events.map((e) => ({ ...e, id: `local-${e.start}-${e.title}` })) } satisfies Saved);
    return null;
  }).catch((e: unknown) => (e instanceof ServerError && PROBLEM[e.message])
    || `I couldn't look up local events just now.${saved ? ' Showing the last list I saved.' : ''} Pull down to try again.`,
  ).finally(() => {
    if (running?.result === result) running = null;
  });
  running = { town, result };
  return result;
}
