import { refreshEvents, type EventSource } from '@/lib/events';
import { list, obj, str } from '@/lib/json';
import { findPlace, type Place } from '@/lib/sos';
import { getSettings, getValue, setValue } from '@/lib/store/kv';
import { planStatus, type Plan } from '@/lib/store/plans';

export type WeatherAlert = {
  id: string; event: string; severity: string; headline: string; description: string; instruction: string; areas: string; ends: string | null; sender: string;
};
export type Forecast = { name: string; summary: string; detail: string };
export type Weather = { place: string; at: number; alerts: WeatherAlert[]; forecast: Forecast[] };

const RANK = ['Extreme', 'Severe', 'Moderate', 'Minor'];
const rank = (s: string) => (RANK.indexOf(s) + RANK.length + 1) % (RANK.length + 1);

/** Reads alerts from api.weather.gov, worst first. */
export function parseAlerts(json: unknown): WeatherAlert[] {
  return list(obj(json).features).map((f) => obj(f.properties)).filter((p) => p.status === 'Actual' && p.messageType !== 'Cancel')
    .map((p) => ({
      id: str(p.id), event: str(p.event), severity: str(p.severity), headline: str(p.headline), description: str(p.description),
      instruction: str(p.instruction), areas: str(p.areaDesc), ends: str(p.ends) || str(p.expires) || null, sender: str(p.senderName),
    }))
    .sort((a, b) => rank(a.severity) - rank(b.severity));
}

export function parseForecast(json: unknown): Forecast[] {
  return list(obj(obj(json).properties).periods).slice(0, 4).map((p) => ({
    name: str(p.name), summary: `${p.temperature}\u00B0${str(p.temperatureUnit)}, ${str(p.shortForecast)}`, detail: str(p.detailedForecast),
  }));
}

async function nws(url: string): Promise<{ status: number; json: unknown }> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 15_000);
  try {
    const res = await fetch(url, { signal: abort.signal, headers: { Accept: 'application/geo+json', 'User-Agent': 'RemiiApp' } });
    return { status: res.status, json: await res.json().catch(() => null) };
  } finally {
    clearTimeout(timer);
  }
}

export const getWeather = () => getValue<Weather | null>('weather', null);

export type Refreshed = 'ok' | 'no-location' | 'outside-us' | 'failed';

/** Gets alerts and the forecast for a rounded location, and keeps the last copy. */
async function refreshWeather(place: Place | null): Promise<Refreshed> {
  if (!place) return 'no-location';
  // Two decimals is about a kilometre: enough for a forecast, not an address.
  const point = `${place.latitude.toFixed(2)},${place.longitude.toFixed(2)}`;
  try {
    const [about, alerts] = await Promise.all([
      nws(`https://api.weather.gov/points/${point}`), nws(`https://api.weather.gov/alerts/active?point=${point}`),
    ]);
    if (about.status === 404) return 'outside-us';
    if (about.status !== 200 || alerts.status !== 200) return 'failed';
    const props = obj(obj(about.json).properties);
    const where = obj(obj(props.relativeLocation).properties);
    const forecast = await nws(str(props.forecast));
    setValue('weather', {
      place: [str(where.city), str(where.state)].filter(Boolean).join(', '),
      at: Date.now(),
      alerts: parseAlerts(alerts.json),
      forecast: forecast.status === 200 ? parseForecast(forecast.json) : [],
    } satisfies Weather);
    return 'ok';
  } catch {
    return 'failed';
  }
}

export type Checked = { weather: Refreshed | null; located: boolean; failed: EventSource[] };

/** Checks everything the person has turned on. Finds the location once, and only if something needs it. */
export async function refreshBriefing(ask: boolean): Promise<Checked> {
  const s = getSettings();
  const sources = (['quakes', 'fires', 'world'] as const).filter((k) => s[k]);
  const needsPlace = s.weather || s.quakes || s.fires;
  const place = needsPlace ? await findPlace(12_000, ask) : null;
  const [weather, failed] = await Promise.all([s.weather ? refreshWeather(place) : null, refreshEvents(sources, place)]);
  return { weather, located: !needsPlace || place !== null, failed };
}

export type PlanGap = { id: string; title: string; detail: string };
export const planGaps = (plans: Plan[]): PlanGap[] =>
  plans.filter((p) => p.items.some((i) => !i.done)).map((p) => ({ id: p.id, title: p.title, detail: planStatus(p) }));
