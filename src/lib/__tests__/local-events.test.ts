import { buildEventsRequest, parseEvents, readEventsBody, readVisited } from '../../../supabase/functions/remii/logic';
import { ServerError } from '@/lib/answer';
import { eventDay, getLocalEvents, refreshLocalEvents } from '@/lib/local-events';

const mockKv = new Map<string, unknown>();
const mockEvents = jest.fn();
jest.mock('@/lib/store/kv', () => ({
  getValue: (k: string, fallback: unknown) => mockKv.get(k) ?? fallback,
  setValue: (k: string, v: unknown) => void mockKv.set(k, v),
}));
jest.mock('@/lib/supabase', () => ({ server: { events: (b: unknown) => mockEvents(b) } }));

const event = (extra = {}) => ({ title: 'Winter market', start_date: '2027-01-02', end_date: '2027-01-02', time: '9 AM', venue: 'Main Square', summary: 'A market.', url: 'https://www.town.gov/market/?utm_source=openai', ...extra });
const read = (...events: object[]) => parseEvents(JSON.stringify({ events }), ['https://town.gov/market'], '2026-12-31');

it('accepts a town and a real date, and nothing else', () => {
  expect(readEventsBody({ town: ' Boulder,\nCO ', today: '2026-12-31', latitude: 40.01 })).toEqual({ town: 'Boulder, CO', today: '2026-12-31' });
  expect(readEventsBody({ town: '', today: '2026-12-31' })).toBeNull();
  expect(readEventsBody({ town: 'Boulder', today: '2026-02-31' })).toBeNull();
  expect(buildEventsRequest({ town: 'Boulder', today: '2026-12-31' }, 'm').input).toBe('Town: Boulder\nFrom 2026-12-31 to 2027-01-14');
});

it('keeps an event only if the search really visited its page', () => {
  expect(read(event())).toHaveLength(1);
  expect(read(event({ url: 'https://town.gov/made-up' }), event({ url: 'javascript:alert(1)' }), event({ url: '' }))).toEqual([]);
});

it('drops past, far-off, undated and repeated events, and sorts by day', () => {
  const items = read(
    event({ title: 'Later', start_date: '2027-01-10', end_date: '2027-01-10' }), event(), event(),
    event({ title: 'Past', start_date: '2026-12-01', end_date: '2026-12-01' }), event({ title: 'Far', start_date: '2027-03-01', end_date: '2027-03-01' }),
    event({ title: 'No date', start_date: 'soon' }), event({ title: 'Running', start_date: '2026-11-20', end_date: '2027-01-05' }),
  );
  expect(items.map((e) => e.title)).toEqual(['Running', 'Winter market', 'Later']);
});

it('reads visited pages from search calls and citations', () => {
  expect(readVisited({ output: [
    { type: 'web_search_call', action: { type: 'search', sources: [{ type: 'url', url: 'https://a' }] } },
    { type: 'web_search_call', action: { type: 'open_page', url: 'https://b' } },
    { type: 'message', content: [{ type: 'output_text', text: '{}', annotations: [{ type: 'url_citation', url: 'https://c' }] }] },
  ] })).toEqual(['https://a', 'https://b', 'https://c']);
});

it('describes days', () => {
  const now = new Date(2026, 11, 31, 12).getTime();
  expect(eventDay({ start: '2027-01-01', end: '2027-01-01', time: '7 PM' }, now)).toBe('Tomorrow, 7 PM');
  expect(eventDay({ start: '2026-12-01', end: '2027-01-01', time: '' }, now)).toBe('Until tomorrow');
});

describe('looking up', () => {
  const item = { title: 'Fair', start: '2999-01-01', end: '2999-01-01', time: '', venue: '', summary: '', url: 'https://a' };
  beforeEach(() => { mockKv.clear(); mockEvents.mockReset().mockResolvedValue([item, { ...item, title: 'Over', start: '2020-01-01', end: '2020-01-01' }]); });

  it('asks once for two calls together, then uses the saved list', async () => {
    await Promise.all([refreshLocalEvents('Boulder', 'open'), refreshLocalEvents('Boulder', 'pull')]);
    expect(await refreshLocalEvents('Boulder', 'pull')).toBeNull();
    expect(mockEvents).toHaveBeenCalledTimes(1);
    expect(Object.keys(mockEvents.mock.calls[0][0])).toEqual(['town', 'today']);
    expect(getLocalEvents('Boulder')?.items.map((e) => e.title)).toEqual(['Fair']);
    expect(getLocalEvents('Denver')).toBeNull();
  });

  it('keeps the old list when a check fails, and says so', async () => {
    mockKv.set('localEvents', { town: 'Boulder', at: 0, items: [{ ...item, id: '1' }] });
    mockEvents.mockRejectedValue(new Error('offline'));
    expect(await refreshLocalEvents('Boulder', 'open')).toMatch(/last list I saved/);
    expect(getLocalEvents('Boulder')?.items).toHaveLength(1);
    mockEvents.mockRejectedValue(new ServerError('sign_in'));
    expect(await refreshLocalEvents('Boulder', 'open')).toMatch(/Sign in/);
  });
});
