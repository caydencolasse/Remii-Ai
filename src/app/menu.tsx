import { router, type Href } from 'expo-router';
import { Search, Settings, SquarePen, X } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_ICONS } from '@/components/tab-bar';
import { IconButton, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { listConversations, setCurrentConversation } from '@/lib/store/chats';

const TABS: [keyof typeof TAB_ICONS, string, Href][] = [
  ['index', 'Chat', '/'], ['briefing', 'Briefing', '/briefing'], ['ideas', 'Ideas', '/ideas'], ['plans', 'Plans', '/plans'], ['library', 'Library', '/library'],
];

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const chats = useLive(() => listConversations().slice(0, 12));
  const openChat = (id: string | null) => {
    setCurrentConversation(id);
    router.dismissTo('/');
  };
  return (
    <View style={[styles.root, { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + Spacing.md }]}>
      <View style={styles.top}>
        <T variant="title">Remii</T>
        <IconButton icon={X} label="Close menu" onPress={() => router.back()} />
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {TABS.map(([name, title, href]) => {
          const Icon = TAB_ICONS[name];
          return (
            <Pressable key={name} accessibilityRole="button" onPress={() => router.dismissTo(href)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Icon size={22} color={Colors.ink} />
              <T variant="heading">{title}</T>
            </Pressable>
          );
        })}
        <View style={styles.line} />
        <T variant="secondary" color={Colors.textSecondary}>Conversations</T>
        {chats.length ? chats.map((c) => (
          <Pressable key={c.id} accessibilityRole="button" onPress={() => openChat(c.id)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <T numberOfLines={1} style={styles.fill}>{c.title}</T>
          </Pressable>
        )) : <T color={Colors.textSecondary}>Will appear here when you start one</T>}
      </ScrollView>
      <View style={styles.bottom}>
        <IconButton icon={Settings} label="Settings" onPress={() => router.push('/settings')} />
        <Pressable accessibilityRole="button" onPress={() => router.push('/history')} style={styles.search}>
          <Search size={18} color={Colors.textSecondary} />
          <T color={Colors.textSecondary}>Search</T>
        </Pressable>
        <IconButton icon={SquarePen} label="New chat" onPress={() => openChat(null)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xxl },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  list: { paddingVertical: Spacing.lg, gap: Spacing.xs },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, borderRadius: Radius.pill },
  pressed: { opacity: 0.6 },
  fill: { flex: 1 },
  line: { height: 1, backgroundColor: Colors.line, marginVertical: Spacing.md },
  bottom: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  search: {
    flex: 1, height: 44, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill, backgroundColor: Colors.card,
  },
});
