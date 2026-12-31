import { useLocalSearchParams } from 'expo-router';
import { Phone, Volume2, VolumeX } from 'lucide-react-native';

import { Steps } from '@/components/steps';
import { Button, Card, DraftTag, Page, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { DANGER_TEXT } from '@/lib/danger';
import { findGuide } from '@/lib/guides';
import { dial } from '@/lib/sos';
import { useReadAloud } from '@/lib/read-aloud';

export default function EmergencyStepsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = findGuide(id);
  const { speaking, toggle } = useReadAloud();
  const call = <Button icon={Phone} title="Call 911" onPress={() => void dial('911')} />;
  if (!guide) {
    return (
      <Page title="Someone is hurt" footer={call}>
        <Card><T variant="heading">{DANGER_TEXT.medical}</T></Card>
        <T color={Colors.textSecondary}>If you can, put the phone on speaker so your hands are free.</T>
      </Page>
    );
  }
  return (
    <Page title={guide.title} footer={call}>
      {guide.reviewed ? null : <DraftTag />}
      <Steps steps={guide.steps} large />
      <Button
        kind="light" icon={speaking ? VolumeX : Volume2} title={speaking ? 'Stop reading' : 'Read aloud'}
        onPress={() => toggle(guide.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(' '))}
      />
      {guide.notes.length ? (
        <Card>
          {guide.notes.map((n) => <T key={n} color={Colors.textSecondary}>{`\u2022 ${n}`}</T>)}
        </Card>
      ) : null}
    </Page>
  );
}
