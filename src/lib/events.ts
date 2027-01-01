import { list, obj, str } from '@/lib/json';
import type { Place } from '@/lib/sos';
import { getValue, setValue } from '@/lib/store/kv';

export type EventSource = 'quakes' | 'fires' | 'world';
export type LiveEvent = {
  id: string; source: EventSource; title: string; detail: string; facts: string[];
  /** When it started, in milliseconds. */
  at: number; url: string;
};
export type Feed = { at: number; items: LiveEvent[] };
export type Feeds = Partial<Record<EventSource, Feed>>;

/** Who published each list, shown with it. */
export const PUBLISHER: Record<EventSource, string> = {
  quakes: 'US Geological Survey',
  fires: 'US National Interagency Fire Center',
  world: 'Global Disaster Alert and Coordination System (UN and European Commission)',
};

type Point = Pick<Place, 'latitude' | 'longitude'>;
const QUAKE_MILES = 200;
const FIRE_MILES = 100;
const WORLD_DAYS = 14;
const DAY = 86_400_000;

const FIRE_FIELDS = 'IrwinID,IncidentName,IncidentTypeCategory,IncidentSize,PercentContained,FireDiscoveryDateTime,ModifiedOnDateTime_dt,POOCounty,POOState';
// Whole lists are downloaded and sorted by distance on the phone, so none of these sites learn where the person is.
const URLS: Record<EventSource, string> = {
  quakes: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',
  fires: 'https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/WFIGS_Incident_Locations_Current/FeatureServer/0/query'
    + `?where=${encodeURIComponent("IncidentTypeCategory IN ('WF','CX') AND IncidentSize >= 10")}&outFields=${FIRE_FIELDS}`
    + '&orderByFields=IncidentSize%20DESC&outSR=4326&f=geojson',
  world: 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/latest',
};

export function milesBetween(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2
    + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 2 * 3959 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const away = (miles: number) => (miles < 1 ? 'Less than 1 mile away' : `${Math.round(miles)} ${Math.round(miles) === 1 ? 'mile' : 'miles'} away`);

/** The features of a GeoJSON answer. Throws on anything else, so an error page never reads as "nothing happening". */
function features(json: unknown) {
  const all = obj(json).features;
  if (!Array.isArray(all)) throw new Error('not a feature list');
  return list(all).map((f) => {
    const [longitude, latitude] = (obj(f.geometry).coordinates as unknown[] | undefined) ?? [];
    const point = num(latitude) === null || num(longitude) === null ? null : { latitude: latitude as number, longitude: longitude as number };
    return { id: str(f.id), p: obj(f.properties), point };
  });
}

/** Earthquakes of magnitude 2.5 and up in the past day, nearest first. */
export function parseQuakes(json: unknown, here: Point): LiveEvent[] {
  return features(json).flatMap(({ id, p, point }) => {
    const mag = num(p.mag);
    const at = num(p.time);
    if (!point || mag === null || at === null || (p.type && p.type !== 'earthquake')) return [];
    const miles = milesBetween(here, point);
    if (miles > QUAKE_MILES) return [];
    const facts = [p.status === 'reviewed' ? 'Checked by a seismologist' : 'Automatic reading, not yet checked by a seismologist'];
    if (p.tsunami === 1) facts.push('USGS links this earthquake to a tsunami message. Check tsunami.gov.');
    return [{ miles, event: { id: `quakes-${id}`, source: 'quakes' as const, title: `Magnitude ${mag.toFixed(1)} earthquake`, detail: `${away(miles)}. ${str(p.place)}`, facts, at, url: str(p.url) } }];
  }).sort((a, b) => a.miles - b.miles).map((q) => q.event);
}

/** Wildfires of 10 acres and up that are not fully contained, nearest first. */
export function parseFires(json: unknown, here: Point): LiveEvent[] {
  return features(json).flatMap(({ p, point }) => {
    const acres = num(p.IncidentSize);
    const contained = num(p.PercentContained);
    if (!point || acres === null || (contained ?? 0) >= 100) return [];
    const miles = milesBetween(here, point);
    if (miles > FIRE_MILES) return [];
    const updated = num(p.ModifiedOnDateTime_dt);
    const name = nameCase(str(p.IncidentName).trim());
    const where = [str(p.POOCounty) && `${str(p.POOCounty)} County`, str(p.POOState).replace('US-', '')].filter(Boolean).join(', ');
    const size = `${Math.round(acres).toLocaleString('en-US')} acres`;
    const held = contained === null ? 'containment not reported' : `${Math.round(contained)}% contained`;
    const facts = [`${size}, ${held}`, where];
    if (updated) facts.push(`Agency record last changed ${new Date(updated).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`);
    return [{ miles, event: {
      id: `fires-${str(p.IrwinID)}`, source: 'fires' as const, title: /\b(fire|complex)$/i.test(name) ? name : `${name || 'Unnamed'} Fire`,
      detail: `${away(miles)}. ${size}, ${held}`, facts: facts.filter(Boolean), at: num(p.FireDiscoveryDateTime) ?? updated ?? 0,
      url: 'https://inciweb.wildfire.gov/',
    } }];
  }).sort((a, b) => a.miles - b.miles).map((f) => f.event);
}

const KIND: Record<string, string> = { EQ: 'Earthquake', TC: 'Tropical cyclone', FL: 'Flood', VO: 'Volcano', WF: 'Wildfire', DR: 'Drought', TS: 'Tsunami' };
/** GDACS times are UTC but carry no zone. */
const utc = (v: unknown) => Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(str(v)) ? str(v) : `${str(v)}Z`);

/** "Magnitude 5.1M, Depth:12.647km" reads better as "Magnitude 5.1, depth 13 km". Floods come with a meaningless "Magnitude 0". */
const tidy = (text: string) => (/^Magnitude 0\s*$/.test(text) ? '' : text.trim()
  .replace(/^Magnitude ([\d.]+)M, Depth:([\d.]+)km$/, (_, m, d) => `Magnitude ${m}, depth ${Math.round(Number(d))} km`)
  .replace(/(\d+) km2$/, (_, n) => `${Number(n).toLocaleString('en-US')} square km`));
const nameCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s(-])[a-z]/g, (c) => c.toUpperCase()) : s);

/** Orange and red disasters with data from the past two weeks, red first and then newest. */
export function parseWorld(json: unknown, now = Date.now()): LiveEvent[] {
  const seen = new Set<string>();
  return features(json).flatMap(({ p }) => {
    const level = str(p.alertlevel);
    const kind = KIND[str(p.eventtype)];
    const id = `world-${str(p.eventtype)}-${p.eventid}`;
    const at = utc(p.fromdate);
    const last = utc(p.todate);
    // GDACS marks even ongoing events as not current, so its flag is ignored and the date of the last data is used.
    const recent = now - last < WORLD_DAYS * DAY;
    if (!kind || !['Red', 'Orange'].includes(level) || Number.isNaN(at) || !recent || seen.has(id)) return [];
    seen.add(id);
    const country = str(p.country).split(',').map((c) => c.trim()).filter(Boolean).join(', ');
    const wide = country.split(',').length > 2;
    const name = nameCase(str(p.eventname).replace(/-\d{2,4}$/, '').trim());
    const severity = tidy(str(obj(p.severitydata).severitytext));
    const event: LiveEvent = {
      id, source: 'world', title: wide && name ? `${kind}: ${name}` : `${kind}${country ? ` in ${country}` : name ? ` ${name}` : ' at sea'}`, detail: `${level} alert${severity ? `. ${severity}` : ''}`,
      facts: [`${level} alert, on a scale of green, orange and red`, name && !wide && `Name: ${name}`, severity, wide && `Countries: ${country}`,
        `Latest data: ${new Date(last).toLocaleDateString([], { dateStyle: 'medium' })}`].filter((f): f is string => typeof f === 'string' && f !== ''), at, url: str(obj(p.url).report),
    };
    return [{ red: level === 'Red', event }];
  }).sort((a, b) => Number(b.red) - Number(a.red) || b.event.at - a.event.at).slice(0, 10).map((w) => w.event);
}

export const getFeeds = () => getValue<Feeds>('events', {});

async function download(url: string): Promise<unknown> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 20_000);
  try {
    const res = await fetch(url, { signal: abort.signal });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Refreshes the lists asked for. One that fails keeps its last copy. Returns the ones that failed. */
export async function refreshEvents(sources: EventSource[], here: Point | null): Promise<EventSource[]> {
  const results = await Promise.all(sources.map(async (source) => {
    if (source !== 'world' && !here) return null;
    try {
      const json = await download(URLS[source]);
      const items = source === 'world' ? parseWorld(json) : source === 'quakes' ? parseQuakes(json, here!) : parseFires(json, here!);
      setValue('events', { ...getFeeds(), [source]: { at: Date.now(), items } } satisfies Feeds);
      return null;
    } catch {
      return source;
    }
  }));
  return results.filter((s) => s !== null);
}
