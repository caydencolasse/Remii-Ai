import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Menu, Wifi } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useOnline } from '@/lib/network';
import type { Expression } from '@/lib/reply';

const AVATAR = {
  attention: require('@/assets/remii/avatar-attention.jpg'),
  calm: require('@/assets/remii/avatar-calm.jpg'),
  explaining: require('@/assets/remii/avatar-explaining.jpg'),
  happy: require('@/assets/remii/avatar-happy.jpg'),
  sober: require('@/assets/remii/avatar-sober.jpg'),
  welcome: require('@/assets/remii/avatar-welcome.jpg'),
  wink: require('@/assets/remii/avatar-wink.jpg'),
};
const BODY = {
  attention: require('@/assets/remii/body-attention.png'),
  calm: require('@/assets/remii/body-calm.png'),
  explaining: require('@/assets/remii/body-explaining.png'),
  happy: require('@/assets/remii/body-happy.png'),
  sober: require('@/assets/remii/body-sober.png'),
  welcome: require('@/assets/remii/body-welcome.png'),
  wink: require('@/assets/remii/body-wink.png'),
};

export function Avatar({ expression = 'calm', size = 76 }: { expression?: Expression; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Image source={AVATAR[expression]} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />
    </View>
  );
}

export function Body({ expression = 'calm', height = 300 }: { expression?: Expression; height?: number }) {
  return <Image source={BODY[expression]} style={{ height, width: '100%' }} contentFit="contain" />;
}

/** Wi-Fi icon only: green when online, grey when answering from the phone. */
export function ConnectionPill() {
  const online = useOnline();
  return (
    <View
      accessible accessibilityLabel={online ? 'Online' : 'Offline. Answering from this phone.'}
      style={[styles.pill, online && { backgroundColor: Colors.greenTint }]}>
      <Wifi size={16} color={online ? Colors.green : Colors.textSecondary} />
    </View>
  );
}

/** The header on every tab: menu, Remii, and that tab's own buttons. */
export function RemiiHeader({ expression, right }: { expression?: Expression; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + Spacing.xs }]}>
      <View style={styles.side}>
        <IconButton icon={Menu} label="Menu" onPress={() => router.push('/menu')} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="About Remii" onPress={() => router.push('/remii')} style={styles.middle}>
        <Avatar expression={expression} />
        <View style={styles.name}>
          <T variant="bodyStrong">Remii</T>
          <ConnectionPill />
        </View>
      </Pressable>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { backgroundColor: Colors.card, boxShadow: '0 1px 4px rgba(22,22,22,0.08)' },
  pill: { height: 24, paddingHorizontal: Spacing.sm, borderRadius: Radius.pill, backgroundColor: Colors.chip, justifyContent: 'center' },
  header: { flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  side: { flex: 1, flexDirection: 'row', paddingTop: Spacing.xs },
  right: { justifyContent: 'flex-end', gap: Spacing.sm },
  middle: { alignItems: 'center', gap: Spacing.xs },
  name: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
});
