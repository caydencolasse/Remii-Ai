import { parseAlerts, parseForecast } from '@/lib/briefing';
import { sosMessage } from '@/lib/sos';
import { formatAge, formatDay, futureTime } from '@/lib/time';

const now = new Date(2026, 11, 30, 21, 0).getTime();

it('reads a check-in time as local, and refuses the past or nonsense', () => {
  expect(futureTime('2026-12-31T07:00', now)?.getHours()).toBe(7);
  expect(futureTime('2026-12-30T07:00', now)).toBeNull();
  expect(futureTime('2027-02-31T07:00', now)).toBeNull();
});

it('names days and ages', () => {
  expect(formatDay(new Date(2026, 11, 31, 1).getTime(), now)).toBe('Tomorrow');
  expect(formatDay(new Date(2026, 11, 29, 23).getTime(), now)).toBe('Yesterday');
  expect(formatAge(now - 90 * 60_000, now)).toBe('2 hours ago');
});

it('sorts alerts worst first and drops tests and cancellations', () => {
  const f = (event: string, severity: string, extra = {}) => ({ properties: { id: event, event, severity, status: 'Actual', messageType: 'Alert', ...extra } });
  const alerts = parseAlerts({
    features: [f('Fog', 'Minor'), f('Odd', 'Unknown'), f('Tornado', 'Extreme'), f('Drill', 'Extreme', { status: 'Test' }), f('Old', 'Severe', { messageType: 'Cancel' })],
  });
  expect(alerts.map((a) => a.event)).toEqual(['Tornado', 'Fog', 'Odd']);
  expect(parseAlerts(null)).toEqual([]);
  expect(parseForecast({ properties: { periods: [{ name: 'Tonight', temperature: 31, temperatureUnit: 'F', shortForecast: 'Snow' }] } })[0].summary).toBe('31\u00B0F, Snow');
});

it('writes an SOS text with or without a location', () => {
  expect(sosMessage(null)).toMatch(/could not get my location/);
  expect(sosMessage({ latitude: 39.1, longitude: -120.95, accuracy: 12, at: now })).toContain('q=39.10000,-120.95000 (within 12 m)');
});
