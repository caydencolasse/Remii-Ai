import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Gradient, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { getHousehold } from '@/lib/store/kv';
import { listMemories } from '@/lib/store/records';

export function AboutYou() {
  const household = useLive(getHousehold);
  const memories = useLive(listMemories);
  const summary = [household.people, household.pets, household.vehicle, household.region].filter(Boolean).join('. ');
  return (
    <View style={styles.list}>
      <Tile kind="brand" title="Household" detail={summary || 'Add who lives with you, your vehicle and region'} href="/remii/about-you/household" />
      <Tile
        kind="user" title="Memory" href="/remii/about-you/memory"
        detail={memories.length ? `${memories.length} ${memories.length === 1 ? 'thing' : 'things'} remembered from your chats` : 'Nothing remembered yet'}
      />
      <T variant="secondary" color={Colors.textSecondary}>Both are stored on this phone. You can read, edit or erase them at any time.</T>
    </View>
  );
}

function Tile({ kind, title, detail, href }: { kind: 'brand' | 'user'; title: string; detail: string; href: Href }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href)}>
      <Gradient kind={kind} style={styles.tile}>
        <T variant="title" color={Colors.onInk}>{title}</T>
        <T color={Colors.onInk} numberOfLines={3}>{detail}</T>
      </Gradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.md },
  tile: { minHeight: 140, borderRadius: Radius.bubble, padding: Spacing.xl, justifyContent: 'space-between', gap: Spacing.md },
});
