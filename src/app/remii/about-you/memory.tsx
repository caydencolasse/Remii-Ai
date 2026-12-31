import { router } from 'expo-router';
import { Brain, FileText, Trash2 } from 'lucide-react-native';
import { Alert } from 'react-native';

import { AddFileButton } from '@/components/add-file-button';
import { Card, Empty, IconButton, Page, Row, SwitchRow, T } from '@/components/ui';
import { useLive } from '@/lib/db';
import { deleteDocument } from '@/lib/files';
import { saveSettings, useSettings } from '@/lib/store/kv';
import { deleteMemory, listDocuments, listMemories, type Document } from '@/lib/store/records';
import { formatDay } from '@/lib/time';

export default function MemoryScreen() {
  const { memory } = useSettings();
  const memories = useLive(listMemories);
  const files = useLive(() => listDocuments().filter((d) => d.kind !== 'photo'));
  const remove = (d: Document) => Alert.alert('Remove this file?', `${d.title} will be deleted from Memory and Library on this phone.`, [
    { text: 'Keep it', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: () => deleteDocument(d) },
  ]);
  return (
    <Page title="Memory" intro="What Remii uses to give you better answers: facts from your chats, and files you add.">
      <Card>
        <SwitchRow
          title="Remember things from chats" value={memory} onChange={(v) => saveSettings({ memory: v })} last
          detail="Saved on this phone. When you ask something online, these facts and matching parts of past chats go to OpenAI with your question."
        />
      </Card>
      <T variant="heading" accessibilityRole="header">Files</T>
      {files.length ? (
        <Card>
          {files.map((f, i) => (
            <Row
              key={f.id} icon={FileText} title={f.title} detail={`${f.kind === 'pdf' ? 'PDF' : 'Note'}, added ${formatDay(f.created_at).toLowerCase()}`}
              last={i === files.length - 1} onPress={() => router.push(`/library/${f.id}`)}
              right={<IconButton icon={Trash2} label={`Remove ${f.title}`} tone="none" onPress={() => remove(f)} />}
            />
          ))}
        </Card>
      ) : null}
      <AddFileButton />
      <T variant="heading" accessibilityRole="header">From your chats</T>
      {memories.length ? (
        <Card>
          {memories.map((m, i) => (
            <Row
              key={m.id} title={m.text} detail={formatDay(m.created_at)} last={i === memories.length - 1}
              right={<IconButton icon={Trash2} label={`Forget ${m.text}`} tone="none" onPress={() => deleteMemory(m.id)} />}
            />
          ))}
        </Card>
      ) : <Empty icon={Brain} title="Nothing remembered yet" detail="Tell Remii something like: remember that we meet at the library." />}
    </Page>
  );
}
