import { router } from 'expo-router';
import { BookOpen, FileText } from 'lucide-react-native';
import { useState } from 'react';

import { AddFileButton } from '@/components/add-file-button';
import { MediaGrid } from '@/components/media-grid';
import { TabPage } from '@/components/tab-page';
import { DraftTag, Item, Segments, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { GUIDES } from '@/lib/guides';
import { listDocuments } from '@/lib/store/records';
import { formatDay } from '@/lib/time';

export default function LibraryScreen() {
  const [part, setPart] = useState<'guides' | 'media'>('guides');
  const files = useLive(() => listDocuments().filter((d) => d.kind !== 'photo'));
  const total = GUIDES.length + files.length;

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
          <AddFileButton />
        </>
      )}
    </TabPage>
  );
}
