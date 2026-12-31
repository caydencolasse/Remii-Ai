import { router, useLocalSearchParams } from 'expo-router';
import { MessageCircle, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { MessageView } from '@/components/message';
import { Button, Card, Empty, Field, IconButton, Page, Row } from '@/components/ui';
import { useLive } from '@/lib/db';
import { deleteConversation, getMessages, listConversations, setCurrentConversation, type Conversation } from '@/lib/store/chats';
import { formatWhen } from '@/lib/time';

export default function HistoryScreen() {
  const { open } = useLocalSearchParams<{ open?: string }>();
  const [search, setSearch] = useState('');
  const chats = useLive(() => listConversations(search.trim()), [search]);
  const messages = useLive(() => (open ? getMessages(open) : []), [open]);

  const show = (id: string) => {
    setCurrentConversation(id);
    router.dismissTo('/');
  };
  const remove = (c: Conversation) =>
    Alert.alert('Delete this conversation?', c.title, [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteConversation(c.id) },
    ]);

  if (open && messages.length) {
    return (
      <Page title="Past conversation" footer={<Button title="Continue this conversation" onPress={() => show(open)} />}>
        {messages.map((m) => <MessageView key={m.id} message={m} last={false} />)}
      </Page>
    );
  }
  return (
    <Page title="Past conversations">
      <Field label="Search" value={search} onChangeText={setSearch} placeholder="A word you remember" autoCorrect={false} />
      {chats.length ? (
        <Card>
          {chats.map((c, i) => (
            <Row
              key={c.id} title={c.title} detail={formatWhen(c.updated_at)} last={i === chats.length - 1} onPress={() => show(c.id)}
              right={<IconButton icon={Trash2} label={`Delete ${c.title}`} tone="none" onPress={() => remove(c)} />}
            />
          ))}
        </Card>
      ) : <Empty icon={MessageCircle} title={search ? 'No matches' : 'No conversations yet'} detail="Your chats are saved on this phone." />}
    </Page>
  );
}
