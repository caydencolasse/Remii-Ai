import { Brain, Trash2 } from 'lucide-react-native';

import { Card, Empty, IconButton, Page, Row, SwitchRow } from '@/components/ui';
import { useLive } from '@/lib/db';
import { saveSettings, useSettings } from '@/lib/store/kv';
import { deleteMemory, listMemories } from '@/lib/store/records';
import { formatDay } from '@/lib/time';

export default function MemoryScreen() {
  const { memory } = useSettings();
  const memories = useLive(listMemories);
  return (
    <Page title="Memory" intro="Facts Remii kept from your chats, to give better answers.">
      <Card>
        <SwitchRow
          title="Remember things from chats" value={memory} onChange={(v) => saveSettings({ memory: v })} last
          detail="Saved on this phone. When you ask something online, these facts and matching parts of past chats go to OpenAI with your question."
        />
      </Card>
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
