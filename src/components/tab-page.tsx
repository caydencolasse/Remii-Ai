import type { ReactElement, ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type RefreshControlProps } from 'react-native';

import { RemiiHeader } from '@/components/remii';
import { T } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import type { Expression } from '@/lib/reply';

/** The shared layout of Briefing, Ideas, Plans and Library. */
export function TabPage({ title, expression, right, children, refresh }: {
  title: string; expression?: Expression; right?: ReactNode; children: ReactNode; refresh?: ReactElement<RefreshControlProps>;
}) {
  return (
    <View style={styles.root}>
      <RemiiHeader expression={expression} right={right} />
      <ScrollView contentContainerStyle={styles.content} refreshControl={refresh}>
        <T variant="title" accessibilityRole="header">{title}</T>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.xxl, gap: Spacing.md },
});
