import { router, type Href } from 'expo-router';
import Constants from 'expo-constants';
import {
  AudioLines, Bell, ChevronRight, CircleAlert, CircleCheck, CircleQuestionMark, File, Lock, ShieldCheck, Sun, UserRound, Users, type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Page, Row, T } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { confirm, eraseEverything } from '@/lib/account';
import { useLive } from '@/lib/db';
import { GUIDES } from '@/lib/guides';
import { listContacts, listDocuments } from '@/lib/store/records';
import { useSession } from '@/lib/supabase';

type Entry = [LucideIcon, string, Href, string?];

export default function SettingsScreen() {
  const contacts = useLive(listContacts).length;
  const files = useLive(() => listDocuments().filter((d) => d.kind !== 'photo')).length;
  const session = useSession();
  const erase = () =>
    confirm('Erase all Remii data?', 'Chats, plans, files, contacts, check-ins and memories on this phone are deleted for good. Your account stays.', 'Erase', () => {
      void eraseEverything().then(() => {
        // The tabs send people to the welcome screen until setup is done.
        if (router.canDismiss()) router.dismissAll();
        else router.replace('/');
      });
    });
  const groups: Entry[][] = [
    [
      [Users, 'Emergency contacts', '/settings/contacts', contacts ? `${contacts} added` : 'None added yet'],
      [Lock, 'Permissions', '/settings/permissions'],
    ],
    [
      [Bell, 'Check-ins and alerts', '/settings/notifications'],
      [Sun, 'Appearance', '/settings/appearance'],
      [AudioLines, 'Voice', '/settings/voice'],
    ],
    [
      [ShieldCheck, 'Privacy and data', '/settings/privacy', 'What stays on this phone'],
      [CircleAlert, 'Report an issue', '/settings/report'],
      [CircleQuestionMark, 'Help and support', '/settings/help'],
      [File, 'About and legal', '/settings/about'],
    ],
    [[UserRound, 'Account', '/settings/account', session ? session.user.email : 'Optional. Sign in for online answers']],
  ];
  return (
    <Page title="Settings">
      <Card>
        <View style={styles.ready}>
          <CircleCheck size={20} color={Colors.green} />
          <T variant="heading">Ready offline</T>
        </View>
        <T color={Colors.textSecondary}>{`${GUIDES.length} guides and ${files} of your own files are stored on this phone.`}</T>
        <Button kind="light" title="What works offline" onPress={() => router.push('/settings/offline')} />
      </Card>
      {groups.map((group, g) => (
        <Card key={g} style={styles.group}>
          {group.map(([icon, title, href, detail], i) => (
            <Row
              key={title} icon={icon} title={title} detail={detail} last={i === group.length - 1} onPress={() => router.push(href)}
              right={<ChevronRight size={20} color={Colors.textSecondary} />}
            />
          ))}
        </Card>
      ))}
      <Button kind="danger" title="Erase all Remii data" onPress={erase} />
      <T variant="caption" color={Colors.textSecondary} center>{`Remii ${Constants.expoConfig?.version ?? ''}`}</T>
    </Page>
  );
}

const styles = StyleSheet.create({
  ready: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  group: { paddingVertical: Spacing.xs, gap: 0 },
});
