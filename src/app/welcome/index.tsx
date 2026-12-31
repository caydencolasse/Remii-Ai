import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body } from '@/components/remii';
import { SosButton } from '@/components/sos-button';
import { Button, T } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { saveSettings } from '@/lib/store/kv';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.lg }]}>
      <View style={styles.top}><SosButton /></View>
      <ScrollView contentContainerStyle={styles.content}>
        <Body expression="welcome" height={260} />
        <T variant="title" center accessibilityRole="header">{"Hi, I'm Remii"}</T>
        <T variant="heading" center>I help you get ready, and tell you what to do when something goes wrong.</T>
        <T color={Colors.textSecondary} center>
          With no signal, I answer from guides and files saved on this phone. I am a guide, not a replacement for 911 or a doctor.
        </T>
      </ScrollView>
      <Button title="Get started" onPress={() => router.push('/welcome/account')} />
      <Button kind="plain" title="Skip setup" onPress={() => saveSettings({ welcomed: true })} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  top: { alignItems: 'flex-end' },
  content: { flexGrow: 1, justifyContent: 'center', gap: Spacing.md },
});
