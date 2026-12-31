import { router } from 'expo-router';
import { Bell, FileText, History, Share2, Siren, SquareCheckBig, WifiOff, type LucideIcon } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AboutYou } from '@/components/about-you';
import { Avatar, ConnectionPill } from '@/components/remii';
import { Button, Empty, Gradient, Page, Segments, T } from '@/components/ui';
import { Colors, Spacing, TouchTarget } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { listActivity } from '@/lib/store/records';
import { formatDay, formatTime } from '@/lib/time';

const ICONS: Record<string, LucideIcon> = { plan: SquareCheckBig, 'check-in': Bell, file: FileText, sos: Siren, offline: WifiOff };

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
        const Icon = ICONS[a.kind] ?? History;
        const day = formatDay(a.created_at);
        return (
          <Fragment key={a.id}>
            {i === 0 || formatDay(activity[i - 1].created_at) !== day ? <T variant="secondary" color={Colors.textSecondary}>{day}</T> : null}
            <View style={styles.row}>
              <Gradient style={styles.icon}><Icon size={20} color={Colors.onRed} /></Gradient>
              <View style={styles.fill}>
                <T variant="bodyStrong">{a.title}</T>
                <T variant="secondary" color={Colors.textSecondary}>{a.detail}</T>
              </View>
              <T variant="caption" color={Colors.textSecondary}>{formatTime(a.created_at)}</T>
            </View>
          </Fragment>
        );
      }) : <Empty icon={History} title="Nothing yet" detail="Plans, check-ins and files Remii handles for you show here." />}
      <Button kind="light" icon={Share2} title="Share Remii" onPress={() => router.push('/remii/share')} />
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { alignItems: 'center', gap: Spacing.sm },
  name: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  icon: { width: TouchTarget, height: TouchTarget, borderRadius: TouchTarget / 2, alignItems: 'center', justifyContent: 'center' },
});
