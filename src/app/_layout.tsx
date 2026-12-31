import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { TextScale } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useSettings } from '@/lib/store/kv';
import '@/lib/check-ins';

void SplashScreen.preventAutoHideAsync();

/** Opens the check-in a tapped notification is about. */
function useCheckInTaps() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const id = response?.notification.request.content.data?.checkIn;
      if (typeof id !== 'string') return;
      void Notifications.clearLastNotificationResponseAsync();
      router.push({ pathname: '/check-in/[id]', params: { id } });
    };
    open(Notifications.getLastNotificationResponse());
    const listener = Notifications.addNotificationResponseReceivedListener(open);
    return () => listener.remove();
  }, []);
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  const { largeText, welcomed } = useSettings();
  const ready = loaded || error !== null;
  useCheckInTaps();
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <TextScale value={largeText ? 1.2 : 1}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerTintColor: Colors.ink,
          headerShadowVisible: false,
          headerTitle: '',
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: Colors.background },
        }}>
        <Stack.Protected guard={welcomed}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!welcomed}>
          <Stack.Screen name="welcome/index" options={{ headerShown: false }} />
          <Stack.Screen name="welcome/account" />
          <Stack.Screen name="welcome/permissions" />
          <Stack.Screen name="welcome/contacts" />
          <Stack.Screen name="welcome/household" />
        </Stack.Protected>
        <Stack.Screen name="menu" options={{ headerShown: false, animation: 'slide_from_left' }} />
        <Stack.Screen name="voice" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
      </Stack>
    </TextScale>
  );
}
