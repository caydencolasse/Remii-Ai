import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowUp, Camera, Clock, FileText, ImageIcon, Mic, Phone, Plus, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';

import { CheckInSheet } from '@/components/check-in-sheet';
import { Chip, MessageView } from '@/components/message';
import { RemiiHeader } from '@/components/remii';
import { SosButton } from '@/components/sos-button';
import { IconButton, Row, Sheet, T } from '@/components/ui';
import { Colors, Spacing, TouchTarget, Type } from '@/constants/theme';
import { send, useAnswering } from '@/lib/chat';
import { useLive } from '@/lib/db';
import { fileUri, getPhoto, importFile, savePhoto } from '@/lib/files';
import { dial } from '@/lib/sos';
import { getCurrentConversation, getMessages, type Message } from '@/lib/store/chats';

const STARTERS = ['The power just went out', 'What should I keep in my car?', 'Help me make a family plan'];

export default function ChatScreen() {
  const conversation = useLive(getCurrentConversation);
  const messages = useLive(() => (conversation ? getMessages(conversation) : []), [conversation]);
  const answering = useAnswering();
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'attach' | 'check-in' | null>(null);
  const list = useRef<FlatList<Message>>(null);
  const expression = messages.at(-1)?.reply?.expression;

  useEffect(() => {
    const timer = setTimeout(() => {
      // A finished answer is read from its first step, so put the question at the top, not the last step.
      if (messages.at(-1)?.role === 'user' || messages.length < 2) list.current?.scrollToEnd({ animated: true });
      else list.current?.scrollToIndex({ index: messages.length - 2, animated: true });
    }, 80);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new message moves the list, not an edit to one
  }, [messages.length, answering]);

  const submit = () => {
    const question = text.trim() || (photo ? 'What do you see in this photo?' : '');
    if (!question || answering) return;
    if (photo) savePhoto(photo, question.slice(0, 60));
    void send(question, photo);
    setText('');
    setPhoto(null);
  };

  const attach = async (from: 'camera' | 'library' | 'file') => {
    setSheet(null);
    // iOS cannot open a picker while the sheet is still closing.
    await new Promise((done) => setTimeout(done, 500));
    try {
      if (from === 'file') {
        const result = await importFile();
        if (result && !result.ok) Alert.alert('Not added', result.message);
        else if (result) router.push(`/library/${result.id}`);
      } else {
        const picked = await getPhoto(from);
        if (picked) setPhoto(picked);
      }
    } catch {
      Alert.alert('Not added', 'Something went wrong opening that. Please try again.');
    }
  };

  const canSend = Boolean(text.trim() || photo);
  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <RemiiHeader
        expression={expression}
        right={<><IconButton icon={Phone} label="Call 911" onPress={() => void dial('911')} /><SosButton /></>}
      />
      <FlatList
        ref={list}
        style={styles.fill}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item, index }) => <MessageView message={item} last={index === messages.length - 1} />}
        contentContainerStyle={[styles.list, !messages.length && styles.start]}
        initialNumToRender={30}
        onScrollToIndexFailed={() => list.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        ListEmptyComponent={
          <View style={styles.empty}>
            <T variant="heading" center>What do you need?</T>
            <T color={Colors.textSecondary} center>Ask a question or plan ahead. With no signal, I answer from what is saved on this phone.</T>
            {STARTERS.map((s) => <Chip key={s} title={s} onPress={() => void send(s)} />)}
          </View>
        }
        ListFooterComponent={answering && answering === conversation ? (
          <View style={styles.thinking} accessibilityLiveRegion="polite">
            <ActivityIndicator color={Colors.textSecondary} />
            <T variant="secondary" color={Colors.textSecondary}>Looking</T>
          </View>
        ) : undefined}
      />
      {photo ? (
        <View style={styles.preview}>
          <Image source={fileUri(photo)} style={styles.thumb} contentFit="cover" />
          <T variant="caption" color={Colors.textSecondary} style={styles.fill}>This photo is sent to OpenAI with your question when you are online.</T>
          <IconButton icon={X} label="Remove photo" tone="none" onPress={() => setPhoto(null)} />
        </View>
      ) : null}
      <View style={styles.composer}>
        <IconButton icon={Plus} label="Add a photo, file or check-in" tone="none" onPress={() => setSheet('attach')} />
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Message Remii"
          placeholderTextColor={Colors.textSecondary}
          accessibilityLabel="Message Remii"
          multiline
          rows={1}
          maxLength={4000}
        />
        {canSend
          ? <IconButton icon={ArrowUp} label="Send" tone="brand" onPress={submit} disabled={answering !== null} />
          : <IconButton icon={Mic} label="Talk to Remii" tone="brand" onPress={() => router.push('/voice')} />}
      </View>
      <Sheet visible={sheet === 'attach'} onClose={() => setSheet(null)}>
        <View>
          <Row icon={Camera} title="Take a photo" onPress={() => void attach('camera')} />
          <Row icon={ImageIcon} title="Choose a photo" onPress={() => void attach('library')} />
          <Row icon={FileText} title="Add a PDF or note" detail="Remii can search it with no signal" onPress={() => void attach('file')} />
          <Row icon={Clock} title="Schedule a check-in" last onPress={() => setSheet('check-in')} />
        </View>
      </Sheet>
      <CheckInSheet visible={sheet === 'check-in'} onClose={() => setSheet(null)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  fill: { flex: 1 },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  start: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', gap: Spacing.md },
  thinking: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.sm },
  preview: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm },
  thumb: { width: 52, height: 52, borderRadius: Spacing.md },
  composer: {
    flexDirection: 'row', alignItems: 'flex-end', marginHorizontal: Spacing.lg, padding: Spacing.xs, borderRadius: 28,
    borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.card,
  },
  input: {
    flex: 1, maxHeight: 120, minHeight: TouchTarget, paddingTop: 12, paddingBottom: 12, paddingHorizontal: Spacing.xs,
    fontSize: Type.bodyStrong.fontSize, fontFamily: 'Inter_400Regular', color: Colors.ink,
  },
});
