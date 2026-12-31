import { AudioModule } from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Bell, Camera, MapPin, Mic, type LucideIcon } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { Button, Card, Row, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { notificationsAllowed, requestNotifications } from '@/lib/check-ins';

type Key = 'notifications' | 'location' | 'microphone' | 'camera';
const LIST: Record<Key, { icon: LucideIcon; title: string; detail: string; get: () => Promise<boolean>; ask: () => Promise<boolean> }> = {
  notifications: {
    icon: Bell, title: 'Notifications', detail: 'So check-ins can reach you', get: notificationsAllowed, ask: requestNotifications,
  },
  location: {
    icon: MapPin, title: 'Location', detail: 'For your SOS text and local weather alerts',
    get: async () => (await Location.getForegroundPermissionsAsync()).granted,
    ask: async () => (await Location.requestForegroundPermissionsAsync()).granted,
  },
  microphone: {
    icon: Mic, title: 'Microphone', detail: 'To talk to Remii instead of typing',
    get: async () => (await AudioModule.getRecordingPermissionsAsync()).granted,
    ask: async () => (await AudioModule.requestRecordingPermissionsAsync()).granted,
  },
  camera: {
    icon: Camera, title: 'Camera', detail: 'To ask about something you can see',
    get: async () => (await ImagePicker.getCameraPermissionsAsync()).granted,
    ask: async () => (await ImagePicker.requestCameraPermissionsAsync()).granted,
  },
};
const KEYS = Object.keys(LIST) as Key[];

async function readAll(): Promise<Record<Key, boolean>> {
  const values = await Promise.all(KEYS.map((k) => LIST[k].get().catch(() => false)));
  return Object.fromEntries(KEYS.map((k, i) => [k, values[i]])) as Record<Key, boolean>;
}

/** Each permission on its own, with why it is needed. All can be skipped. */
export function PermissionsList() {
  const [on, setOn] = useState<Record<Key, boolean> | null>(null);
  const refresh = useCallback(() => void readAll().then(setOn), []);
  useEffect(() => {
    refresh();
    const listener = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => listener.remove();
  }, [refresh]);

  const allow = async (key: Key) => {
    const granted = await LIST[key].ask().catch(() => false);
    refresh();
    // The phone only asks once. After that it has to be changed in its settings.
    if (!granted) void Linking.openSettings().catch(() => undefined);
  };
  return (
    <Card>
      {KEYS.map((key, i) => {
        const { icon, title, detail } = LIST[key];
        return (
          <Row
            key={key} icon={icon} title={title} detail={detail} last={i === KEYS.length - 1}
            right={on?.[key] ? <T variant="secondary" color={Colors.green}>On</T> : <Button kind="light" title="Allow" onPress={() => void allow(key)} />}
          />
        );
      })}
    </Card>
  );
}
