import { router } from 'expo-router';
import { BookOpen, FileText, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { MediaGrid } from '@/components/media-grid';
import { TabPage } from '@/components/tab-page';
import { Button, DraftTag, Item, Segments, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { importFile } from '@/lib/files';
import { GUIDES } from '@/lib/guides';
import { listDocuments } from '@/lib/store/records';
import { formatDay } from '@/lib/time';

export default function LibraryScreen() {
  const [part, setPart] = useState<'guides' | 'media'>('guides');
  const [busy, setBusy] = useState(false);
  const files = useLive(() => listDocuments().filter((d) => d.kind !== 'photo'));
  const total = GUIDES.length + files.length;

  const add = async () => {
    setBusy(true);
    try {
      const result = await importFile();
      if (result && !result.ok) Alert.alert('Not added', result.message);
    } catch {
      Alert.alert('Not added', 'That file could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <TabPage title="Library">
      <Segments value={part} onChange={setPart} options={{ guides: 'Guides', media: 'Media' }} />
      {part === 'media' ? <MediaGrid /> : (
        <>
          <T color={Colors.textSecondary}>{`${total} ${total === 1 ? 'guide' : 'guides'} on this phone. Remii can answer from them with no signal.`}</T>
          {GUIDES.map((g) => (
            <Item
              key={g.id} icon={BookOpen} title={g.title} detail={`${g.steps.length} steps`} tag={g.reviewed ? null : <DraftTag />}
              onPress={() => router.push(`/library/${g.id}`)}
            />
          ))}
          {files.map((f) => (
            <Item
              key={f.id} icon={FileText} title={f.title} detail={`${f.kind === 'pdf' ? 'PDF' : 'Note'}, added ${formatDay(f.created_at).toLowerCase()}`}
              onPress={() => router.push(`/library/${f.id}`)}
            />
          ))}
          <Button kind="light" icon={Plus} title={busy ? 'Reading the file' : 'Add a PDF or note'} busy={busy} onPress={() => void add()} />
          <T variant="caption" color={Colors.textSecondary}>
            Files stay on this phone. A PDF goes through the Remii server once to read its text, and is not kept there.
          </T>
        </>
      )}
    </TabPage>
  );
}
