import * as Clipboard from 'expo-clipboard';
import { Link, Mail, MessageCircle, Share2, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Share, StyleSheet, View } from 'react-native';

import { Body } from '@/components/remii';
import { Gradient, IconButton, Page, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';

const LINK = 'https://remii.ai';
const WORDS = 'This is Remii. It helps in an emergency, even with no signal.';
const encoded = encodeURIComponent(`${WORDS} ${LINK}`);

export default function ShareRemiiScreen() {
  const [copied, setCopied] = useState(false);
  const ways: [LucideIcon, string, () => Promise<unknown>][] = [
    [Share2, 'Share', () => Share.share({ message: `${WORDS} ${LINK}` })],
    [MessageCircle, 'Messages', () => Linking.openURL(`sms:&body=${encoded}`)],
    [Mail, 'Email', () => Linking.openURL(`mailto:?subject=Remii&body=${encoded}`)],
    [Link, copied ? 'Copied' : 'Copy link', async () => { await Clipboard.setStringAsync(LINK); setCopied(true); }],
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
          <View key={i} style={styles.way}>
            <IconButton icon={icon} label={title} size={56} onPress={() => void act().catch(() => undefined)} />
            <T variant="caption">{title}</T>
          </View>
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
});
