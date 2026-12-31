import { router } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AboutYou } from '@/components/about-you';
import { ClayIcon } from '@/components/clay-icon';
import { Avatar, ConnectionPill } from '@/components/remii';
import { Button, Empty, Page, Segments, T } from '@/components/ui';
import type { ClayName } from '@/constants/clay-icons';
import { Colors, Spacing } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { listActivity } from '@/lib/store/records';
import { formatDay, formatTime } from '@/lib/time';

const ICONS: Record<string, ClayName> = { plan: 'checklist', 'check-in': 'bell', file: 'document', sos: 'siren', offline: 'no-signal' };

export default function RemiiScreen() {
  const [part, setPart] = useState<'activity' | 'about'>('activity');
  const activity = useLive(listActivity);
  return (
    <Page>
      <View style={styles.top}>
        <Avatar size={112} />
        <View style={styles.name}>
          <T variant="title" accessibilityRole="header">Remii</T>
          <ConnectionPill />
        </View>
      </View>
      <Segments value={part} onChange={setPart} options={{ activity: 'Activity', about: 'About you' }} />
      {part === 'about' ? <AboutYou /> : activity.length ? activity.map((a, i) => {
        const day = formatDay(a.created_at);
        return (
          <Fragment key={a.id}>
            {i === 0 || formatDay(activity[i - 1].created_at) !== day ? <T variant="secondary" color={Colors.textSecondary}>{day}</T> : null}
            <View style={styles.row}>
              <ClayIcon name={ICONS[a.kind] ?? 'history'} size={44} />
              <View style={styles.fill}>
                <T variant="bodyStrong">{a.title}</T>
                <T variant="secondary" color={Colors.textSecondary}>{a.detail}</T>
              </View>
              <T variant="caption" color={Colors.textSecondary}>{formatTime(a.created_at)}</T>
            </View>
          </Fragment>
        );
      }) : <Empty icon="history" title="Nothing yet" detail="Plans, check-ins and files Remii handles for you show here." />}
      <Button kind="light" icon={Share2} title="Share Remii" onPress={() => router.push('/remii/share')} />
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { alignItems: 'center', gap: Spacing.sm },
  name: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
});
