import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Gradient, T } from '@/components/ui';
import { Colors, Radius, Spacing, TouchTarget } from '@/constants/theme';

export function SosButton({ round }: { round?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Emergency SOS" onPress={() => router.push('/sos')}>
      <Gradient style={[styles.sos, round && styles.round]}><T variant="bodyStrong" color={Colors.onRed}>SOS</T></Gradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sos: { height: TouchTarget, paddingHorizontal: Spacing.md, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  round: { width: 56, height: 56, paddingHorizontal: 0 },
});
