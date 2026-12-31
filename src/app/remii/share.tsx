import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, View } from 'react-native';

import { ClayIcon } from '@/components/clay-icon';
import { Body } from '@/components/remii';
import { Gradient, Page, T } from '@/components/ui';
import type { ClayName } from '@/constants/clay-icons';
import { Colors, Radius, Spacing } from '@/constants/theme';

const LINK = 'https://remii.ai';
const WORDS = 'This is Remii. It helps in an emergency, even with no signal.';
const encoded = encodeURIComponent(`${WORDS} ${LINK}`);

export default function ShareRemiiScreen() {
  const [copied, setCopied] = useState(false);
  const ways: [ClayName, string, () => Promise<unknown>][] = [
    ['share', 'Share', () => Share.share({ message: `${WORDS} ${LINK}` })],
    ['chat', 'Messages', () => Linking.openURL(`sms:&body=${encoded}`)],
    ['mail', 'Email', () => Linking.openURL(`mailto:?subject=Remii&body=${encoded}`)],
    ['link', copied ? 'Copied' : 'Copy link', async () => { await Clipboard.setStringAsync(LINK); setCopied(true); }],
  ];
  return (
    <Page title="Share Remii">
      <View style={styles.card}>
        <Body expression="welcome" height={260} />
        <Gradient style={styles.bubble}>
          <T variant="heading" color={Colors.onRed}>{"Hi, I'm Remii. I help in an emergency, even with no signal. Add me before you need me."}</T>
        </Gradient>
      </View>
      <View style={styles.ways}>
        {ways.map(([icon, title, act], i) => (
          <Pressable
            key={i} accessibilityRole="button" onPress={() => void act().catch(() => undefined)}
            style={({ pressed }) => [styles.way, pressed && styles.pressed]}>
            <ClayIcon name={icon} size={56} />
            <T variant="caption">{title}</T>
          </Pressable>
        ))}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.card, borderRadius: Radius.sheet, borderWidth: 1, borderColor: Colors.line, padding: Spacing.xxl, gap: Spacing.lg },
  bubble: { borderRadius: Radius.bubble, padding: Spacing.lg },
  ways: { flexDirection: 'row', justifyContent: 'space-between' },
  way: { alignItems: 'center', gap: Spacing.sm, minWidth: 72 },
  pressed: { opacity: 0.7 },
});
