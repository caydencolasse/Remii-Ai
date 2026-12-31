import { getFeeds, milesBetween, parseFires, parseQuakes, parseWorld, refreshEvents } from '@/lib/events';

const mockKv = new Map<string, unknown>();
jest.mock('@/lib/store/kv', () => ({
  getValue: (k: string, fallback: unknown) => mockKv.get(k) ?? fallback,
  setValue: (k: string, v: unknown) => void mockKv.set(k, v),
}));

const denver = { latitude: 39.74, longitude: -104.99 };
const at = (longitude: number, latitude: number, properties: object, id = '1') => ({ id, geometry: { type: 'Point', coordinates: [longitude, latitude, 5] }, properties });
const now = Date.UTC(2026, 11, 31, 4);

it('measures distance in miles', () => {
  expect(milesBetween(denver, { latitude: 40.76, longitude: -111.89 })).toBeCloseTo(371, -1);
  expect(milesBetween(denver, denver)).toBe(0);
});

it('keeps nearby earthquakes, nearest first', () => {
  const quake = (mag: number | null, extra = {}) => ({ mag, place: 'somewhere', time: now, type: 'earthquake', status: 'automatic', ...extra });
  const items = parseQuakes({ features: [
    at(-105.9, 39.7, quake(3)), at(-105, 39.8, quake(2.6, { tsunami: 1 }), '2'), at(-118, 34, quake(6), '3'),
    at(-105, 39.7, quake(2.8, { type: 'quarry blast' }), '4'), at(-105, 39.7, quake(null), '5'),
  ] }, denver);
  expect(items.map((q) => q.id)).toEqual(['quakes-2', 'quakes-1']);
  expect(items[0].title).toBe('Magnitude 2.6 earthquake');
  expect(items[0].facts.join(' ')).toMatch(/tsunami/);
});

it('keeps nearby fires that are still burning and does not guess containment', () => {
  const fire = (IncidentName: string, extra = {}) => ({ IrwinID: IncidentName, IncidentName, IncidentSize: 1234, PercentContained: 40, FireDiscoveryDateTime: now, POOCounty: 'Boulder', POOState: 'US-CO', ...extra });
  const items = parseFires({ features: [
    at(-105.3, 40, fire('Ridge', { PercentContained: null })), at(-105.3, 40, fire('Done', { PercentContained: 100 })), at(-120, 38, fire('Far')), at(-105, 39.8, fire('East Complex')),
  ] }, denver);
  expect(items.map((f) => f.title)).toEqual(['East Complex', 'Ridge Fire']);
  expect(items[1].detail).toMatch(/1,234 acres, containment not reported/);
});

it('lists current orange and red disasters, red first, reading times as UTC', () => {
  const event = (eventid: number, alertlevel: string, extra = {}) => at(0, 0, { eventtype: 'FL', eventid, alertlevel, iscurrent: 'false', fromdate: '2026-12-30T00:00:00', todate: '2026-12-31T00:00:00', country: 'Peru', url: { report: 'https://x' }, ...extra });
  const items = parseWorld({ features: [
    event(1, 'Orange', { eventname: 'Central America-2026', country: 'Belize, Mexico, Panama' }), event(2, 'Red'), event(3, 'Green'), event(2, 'Red'), event(4, 'Red', { todate: '2026-12-01T00:00:00' }),
  ] }, now);
  expect(items.map((e) => e.id)).toEqual(['world-FL-2', 'world-FL-1']);
  expect(items[0].title).toBe('Flood in Peru');
  expect(items[1].title).toBe('Flood: Central America');
  expect(items[0].at).toBe(Date.UTC(2026, 11, 30));
});

it('never reads an error answer as nothing happening', () => {
  expect(() => parseFires({ error: { code: 400 } }, denver)).toThrow();
  expect(() => parseWorld(null)).toThrow();
});

it('keeps the last copy of a list that fails, and never sends the location', async () => {
  const old = { at: 1, items: [] };
  mockKv.set('events', { fires: old });
  const calls: string[] = [];
  global.fetch = jest.fn(async (url: string) => {
    calls.push(url);
    return { ok: true, json: async () => (url.includes('arcgis') ? { error: {} } : { features: [] }) };
  }) as unknown as typeof fetch;
  expect(await refreshEvents(['quakes', 'fires', 'world'], denver)).toEqual(['fires']);
  expect(getFeeds().fires).toEqual(old);
  expect(getFeeds().quakes?.at).toBeGreaterThan(1);
  expect(calls.join()).not.toMatch(/39\.7|104\.9/);
  calls.length = 0;
  await refreshEvents(['quakes', 'world'], null);
  expect(calls).toHaveLength(1);
});
