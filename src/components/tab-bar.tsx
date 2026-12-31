import { BookOpen, Lightbulb, MessageCircle, Newspaper, SquareCheckBig, type LucideIcon } from 'lucide-react-native';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export const TAB_ICONS: Record<string, LucideIcon> = {
  index: MessageCircle, briefing: Newspaper, ideas: Lightbulb, plans: SquareCheckBig, library: BookOpen,
};

/** The floating white pill at the bottom of the five main screens. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.holder, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const Icon = TAB_ICONS[route.name] ?? MessageCircle;
          const selected = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={descriptors[route.key].options.title}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!selected && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={[styles.tab, selected && styles.selected]}>
              <Icon size={22} color={Colors.ink} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  holder: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, backgroundColor: Colors.background },
  bar: {
    height: 60, flexDirection: 'row', padding: Spacing.sm, borderRadius: Radius.pill, backgroundColor: Colors.card,
    boxShadow: '0 6px 20px rgba(22,22,22,0.10)',
  },
  tab: { flex: 1, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: Colors.chip },
});
