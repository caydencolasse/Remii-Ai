import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { ListOrdered, Share2 } from 'lucide-react-native';
import { Alert, StyleSheet } from 'react-native';

import { Steps } from '@/components/steps';
import { Button, Card, DraftTag, Page, T } from '@/components/ui';
import { Colors, Radius } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { deleteDocument, fileUri } from '@/lib/files';
import { findGuide } from '@/lib/guides';
import { getDocument } from '@/lib/store/records';

export default function ReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = findGuide(id);
  const file = useLive(() => getDocument(id), [id]);

  if (guide) {
    return (
      <Page title={guide.title} intro={guide.summary}>
        {guide.reviewed ? <T variant="secondary" color={Colors.textSecondary}>{`Reviewed by ${guide.reviewedBy}`}</T> : <DraftTag />}
        <Card><Steps steps={guide.steps} /></Card>
        {guide.notes.length ? <Card>{guide.notes.map((n) => <T key={n} color={Colors.textSecondary}>{`\u2022 ${n}`}</T>)}</Card> : null}
        <Button icon={ListOrdered} title="Large steps" onPress={() => router.push(`/sos/guide/${guide.id}`)} />
      </Page>
    );
  }
  if (!file) return <Page title="Library"><T color={Colors.textSecondary}>This is no longer saved on this phone.</T></Page>;

  const remove = () =>
    Alert.alert('Delete this?', 'It is removed from this phone and cannot be brought back.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { router.back(); deleteDocument(file); } },
    ]);
  return (
    <Page title={file.title}>
      {file.kind === 'photo' && file.file ? <Image source={fileUri(file.file)} style={styles.photo} contentFit="contain" /> : null}
      {file.text ? <Card><T selectable>{file.text.slice(0, 20_000)}</T></Card> : null}
      {file.text.length > 20_000 ? <T color={Colors.textSecondary}>Open the original to read the rest. Remii can search all of it.</T> : null}
      {file.file ? (
        <Button
          kind="light" icon={Share2} title="Open or share the original"
          onPress={() => void Sharing.shareAsync(fileUri(file.file!)).catch(() => Alert.alert('That file could not be opened'))}
        />
      ) : null}
      <Button kind="danger" title="Delete" onPress={remove} />
    </Page>
  );
}

const styles = StyleSheet.create({ photo: { width: '100%', aspectRatio: 1, borderRadius: Radius.card, backgroundColor: Colors.chip } });
