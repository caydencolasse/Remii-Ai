import { first, run, useLive } from '@/lib/db';

export function getValue<T>(key: string, fallback: T): T {
  const row = first<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]);
  return row ? (JSON.parse(row.value) as T) : fallback;
}

export function setValue(key: string, value: unknown): void {
  run('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, JSON.stringify(value)]);
}

export type Settings = {
  welcomed: boolean;
  /** Search past chats and save facts from them. */
  memory: boolean;
  /** Send household details, never medical notes, with online questions. */
  shareHousehold: boolean;
  readAloud: boolean;
  voice: string | null;
  largeText: boolean;
  /** Which parts of the Briefing to show. */
  weather: boolean;
  quakes: boolean;
  fires: boolean;
  world: boolean;
  /** Events near `town`. Off until the person turns it on, because the town is sent to the server. */
  local: boolean;
  town: string;
  planGaps: boolean;
};

const DEFAULTS: Settings = {
  welcomed: false, memory: true, shareHousehold: false, readAloud: true, voice: null, largeText: false, weather: true,
  quakes: true, fires: true, world: true, local: false, town: '', planGaps: true,
};

export const getSettings = (): Settings => ({ ...DEFAULTS, ...getValue<Partial<Settings>>('settings', {}) });
export const saveSettings = (change: Partial<Settings>) => setValue('settings', { ...getSettings(), ...change });
export const useSettings = () => useLive(getSettings);

export type Household = { people: string; pets: string; vehicle: string; region: string; medical: string; updatedAt: number | null };
const NO_HOUSEHOLD: Household = { people: '', pets: '', vehicle: '', region: '', medical: '', updatedAt: null };

export const getHousehold = (): Household => ({ ...NO_HOUSEHOLD, ...getValue<Partial<Household>>('household', {}) });
export const saveHousehold = (h: Household) => setValue('household', { ...h, updatedAt: Date.now() });

/** What may be sent with an online question. Medical notes are never part of it. */
export function householdForServer(h: Household, allowed: boolean): string {
  if (!allowed) return '';
  return [['People', h.people], ['Pets', h.pets], ['Vehicle', h.vehicle], ['Region', h.region]]
    .filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join('. ');
}
