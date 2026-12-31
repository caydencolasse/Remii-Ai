import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { newId } from '@/lib/id';
import { formatWhen } from '@/lib/time';
import { addCheckIn, closeCheckIn, getCheckIn, logActivity } from '@/lib/store/records';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

/* eslint-disable import/namespace -- these enums exist, but the lint rule cannot read how the package exports them */
const allowed = (p: Notifications.NotificationPermissionsStatus) =>
  p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

export const notificationsAllowed = async () => Platform.OS !== 'web' && allowed(await Notifications.getPermissionsAsync());

export async function requestNotifications(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('check-ins', { name: 'Check-ins', importance: Notifications.AndroidImportance.HIGH });
  }
  return (await notificationsAllowed()) || allowed(await Notifications.requestPermissionsAsync());
}

/* eslint-enable import/namespace */

export type Scheduled = { id: string; notified: boolean };

/** Saves a check-in and sets a notification on this phone. Works with no signal. */
export async function scheduleCheckIn(at: Date, question: string): Promise<Scheduled> {
  const id = newId();
  let notificationId: string | null = null;
  try {
    if (await requestNotifications()) {
      notificationId = await Notifications.scheduleNotificationAsync({
        content: { title: 'Remii is checking in', body: question, sound: true, data: { checkIn: id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'check-ins' },
      });
    }
  } catch (e) {
    console.warn('Could not schedule the notification', e);
  }
  addCheckIn(id, at.getTime(), question, notificationId);
  logActivity('check-in', 'Scheduled a check-in', formatWhen(at.getTime()));
  return { id, notified: notificationId !== null };
}

export async function endCheckIn(id: string, status: 'answered' | 'cancelled', answer: string | null = null): Promise<void> {
  const checkIn = getCheckIn(id);
  if (!checkIn || checkIn.status !== 'scheduled') return;
  closeCheckIn(id, status, answer);
  if (checkIn.notification_id && Platform.OS !== 'web') {
    await Notifications.cancelScheduledNotificationAsync(checkIn.notification_id).catch(() => undefined);
  }
}

export const cancelAllNotifications = async () => {
  if (Platform.OS !== 'web') await Notifications.cancelAllScheduledNotificationsAsync();
};
