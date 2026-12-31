import { router } from 'expo-router';
import { Car, ChevronRight, Cross, Phone, TriangleAlert, Users, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/remii';
import { Gradient, Page, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { GUIDES } from '@/lib/guides';
import { dial } from '@/lib/sos';
import { listContacts } from '@/lib/store/records';

export default function SosScreen() {
  const contacts = useLive(listContacts);
  const escape = GUIDES.find((g) => g.id === 'vehicle-escape');
  const names = contacts.map((c) => c.name).join(', ');
  return (
    <Page>
      <View style={styles.top}>
        <Avatar expression="sober" />
        <T variant="title" center accessibilityRole="header">Is anyone in danger right now?</T>
        <T variant="bodyStrong" color={Colors.textSecondary} center>If yes, call first.</T>
      </View>
      <Choice primary icon={Phone} title="Call 911" detail="Opens your phone dialer" onPress={() => void dial('911')} />
      <Choice
        icon={Users} title="Alert my contacts"
        detail={contacts.length ? `Opens a text to ${names} with your location. You press send.` : 'Add someone to text first'}
        onPress={() => router.push(contacts.length ? '/sos/alert-sent' : '/settings/contacts')}
      />
      {escape ? (
        <Choice icon={Car} title="I'm trapped in a vehicle" detail={`${escape.steps.length} steps. Works offline.`} onPress={() => router.push('/sos/guide/vehicle-escape')} />
      ) : null}
      <Choice icon={Cross} title="Someone is hurt" detail="What to do first" onPress={() => router.push('/sos/guide/first-aid')} />
      <View style={styles.note}>
        <TriangleAlert size={18} color={Colors.textSecondary} />
        <T variant="caption" color={Colors.textSecondary} style={styles.fill}>Remii is a guide, not a replacement for emergency services or a doctor.</T>
      </View>
    </Page>
  );
}

function Choice({ icon: Icon, title, detail, onPress, primary }: {
  icon: LucideIcon; title: string; detail: string; onPress: () => void; primary?: boolean;
}) {
  const color = primary ? Colors.onRed : Colors.ink;
  const inside = (
    <>
      <Icon size={26} color={color} />
      <View style={styles.fill}>
        <T variant="heading" color={color}>{title}</T>
        <T variant="secondary" color={primary ? Colors.onRed : Colors.textSecondary}>{detail}</T>
      </View>
      <ChevronRight size={22} color={color} />
    </>
  );
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      {primary ? <Gradient style={styles.choice}>{inside}</Gradient> : <View style={[styles.choice, styles.light]}>{inside}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: Spacing.sm },
  fill: { flex: 1 },
  pressed: { opacity: 0.7 },
  choice: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.sheet },
  light: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.line },
  note: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.sm },
});
