import type { ClayName } from '@/constants/clay-icons';
import type { LiveEvent } from '@/lib/events';

/**
 * Words in a US National Weather Service alert name, and the icon for them. The first match wins, so the more
 * specific name comes first: a "Freezing Fog Advisory" is about ice, a "Hurricane Force Wind Warning" about wind.
 */
const ALERTS: [RegExp, ClayName][] = [
  [/tornado/i, 'tornado'],
  [/tsunami/i, 'tsunami'],
  [/hurricane force wind/i, 'wind'],
  [/hurricane|tropical|typhoon/i, 'hurricane'],
  [/flood|storm surge|hydrologic/i, 'flood'],
  [/avalanche/i, 'avalanche'],
  [/winter|snow|blizzard|ice storm|freezing|sleet/i, 'snow'],
  [/thunderstorm/i, 'thunderstorm'],
  [/dust/i, 'dust'],
  [/red flag|\bfire\b/i, 'wildfire'],
  [/air quality|air stagnation|smoke/i, 'air-quality'],
  [/volcano|ashfall/i, 'volcano'],
  [/earthquake/i, 'earthquake'],
  [/heat/i, 'heat'],
  [/cold|chill|freeze|frost/i, 'cold'],
  [/fog/i, 'fog'],
  // The picture has the words "High surf advisory" on it, so a warning must not use it.
  [/^high surf advisory$/i, 'high-surf-advisory'],
  [/small craft|marine|hazardous seas|^storm (warning|watch)$/i, 'boat'],
  [/wind|gale/i, 'wind'],
  [/radiological|nuclear/i, 'radiation'],
  [/evacuation/i, 'evacuation'],
  [/civil|law enforcement|local area emergency|telephone outage|child abduction|blue alert|shelter in place/i, 'announcement'],
];

/** The icon for a weather alert, or the plain warning sign for a name that is not on the list. */
export const alertIcon = (event: string): ClayName => ALERTS.find(([words]) => words.test(event))?.[1] ?? 'alert';

/** GDACS event types, as they appear in a world event's id. */
const WORLD: Record<string, ClayName> = {
  EQ: 'earthquake', TC: 'hurricane', FL: 'flood', VO: 'volcano', WF: 'wildfire', DR: 'drought', TS: 'tsunami',
};

export function eventIcon({ id, source }: Pick<LiveEvent, 'id' | 'source'>): ClayName {
  if (source === 'quakes') return 'earthquake';
  if (source === 'fires') return 'wildfire';
  return WORLD[id.split('-')[1]] ?? 'world';
}
