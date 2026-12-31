import { existsSync, readdirSync } from 'fs';
import { join } from 'path';

import { ClayIcons } from '@/constants/clay-icons';
import { alertIcon, eventIcon } from '@/lib/event-icon';

it.each([
  ['Tornado Warning', 'tornado'],
  ['Severe Thunderstorm Watch', 'thunderstorm'],
  ['Flash Flood Warning', 'flood'],
  ['Storm Surge Warning', 'flood'],
  ['Tropical Storm Warning', 'hurricane'],
  ['Hurricane Force Wind Warning', 'wind'],
  ['Winter Storm Warning', 'snow'],
  ['Freezing Fog Advisory', 'snow'],
  ['Freeze Warning', 'cold'],
  ['Extreme Cold Warning', 'cold'],
  ['Extreme Heat Warning', 'heat'],
  ['Red Flag Warning', 'wildfire'],
  ['Fire Weather Watch', 'wildfire'],
  ['Dense Smoke Advisory', 'air-quality'],
  ['Dense Fog Advisory', 'fog'],
  ['Wind Advisory', 'wind'],
  ['Blowing Dust Advisory', 'dust'],
  ['High Surf Advisory', 'high-surf-advisory'],
  ['High Surf Warning', 'alert'],
  ['Small Craft Advisory', 'boat'],
  ['Evacuation Immediate', 'evacuation'],
  ['Radiological Hazard Warning', 'radiation'],
  ['Hazardous Materials Warning', 'alert'],
  ['Civil Emergency Message', 'announcement'],
  ['Special Weather Statement', 'alert'],
  ['', 'alert'],
])('shows %s as %s', (name, icon) => {
  expect(alertIcon(name)).toBe(icon);
});

it('picks a live event icon from where it came from and its type', () => {
  expect(eventIcon({ id: 'quakes-us123', source: 'quakes' })).toBe('earthquake');
  expect(eventIcon({ id: 'fires-{ABC}', source: 'fires' })).toBe('wildfire');
  expect(eventIcon({ id: 'world-TC-1001', source: 'world' })).toBe('hurricane');
  expect(eventIcon({ id: 'world-DR-7', source: 'world' })).toBe('drought');
  expect(eventIcon({ id: 'world-XX-7', source: 'world' })).toBe('world');
});

it('has a file for every icon, and an icon for every file', () => {
  const folder = join(__dirname, '../../../assets/icons/clay');
  expect(existsSync(folder)).toBe(true);
  expect(readdirSync(folder).sort()).toEqual(Object.keys(ClayIcons).map((n) => `${n}.webp`).sort());
});
