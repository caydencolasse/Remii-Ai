import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { Linking } from 'react-native';

import type { Contact } from '@/lib/store/records';
import { logActivity } from '@/lib/store/records';

/** Opens the phone dialer. The person still presses call. */
export const dial = (number: string) => Linking.openURL(`tel:${number.replace(/[^\d+]/g, '')}`).catch(() => undefined);

export type Place = { latitude: number; longitude: number; accuracy: number | null; at: number };

const toPlace = (l: Location.LocationObject): Place => ({
  latitude: l.coords.latitude, longitude: l.coords.longitude, accuracy: l.coords.accuracy, at: l.timestamp,
});

/** Where the phone is, or null. Never waits longer than `wait`, so it cannot hold up help. */
export async function findPlace(wait = 6000, ask = true): Promise<Place | null> {
  const give = new Promise<null>((done) => setTimeout(() => done(null), wait));
  const look = (async () => {
    const permission = ask ? await Location.requestForegroundPermissionsAsync() : await Location.getForegroundPermissionsAsync();
    if (!permission.granted) return null;
    const last = Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 }).catch(() => null);
    const now = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).then(toPlace, () => null);
    const fresh = await Promise.race([now, new Promise<null>((done) => setTimeout(() => done(null), wait - 500))]);
    const known = await last;
    return fresh ?? (known && toPlace(known));
  })().catch(() => null);
  return Promise.race([look, give]);
}

export const coordinates = (p: Place) => `${p.latitude.toFixed(5)}, ${p.longitude.toFixed(5)}`;

export function sosMessage(place: Place | null): string {
  const where = place
    ? `My location: https://maps.google.com/?q=${place.latitude.toFixed(5)},${place.longitude.toFixed(5)}${place.accuracy ? ` (within ${Math.round(place.accuracy)} m)` : ''}`
    : 'I could not get my location.';
  return `I need help. Please call me. If you can't reach me, call 911. ${where}`;
}

export type TextResult = 'sent' | 'cancelled' | 'unknown' | 'unavailable';

/** Opens a text to the emergency contacts. The person sends it themselves. */
export async function textContacts(contacts: Contact[], place: Place | null): Promise<TextResult> {
  if (!(await SMS.isAvailableAsync())) return 'unavailable';
  const { result } = await SMS.sendSMSAsync(contacts.map((c) => c.phone), sosMessage(place));
  if (result === 'sent') logActivity('sos', 'Texted your emergency contacts', contacts.map((c) => c.name).join(', '));
  return result;
}
