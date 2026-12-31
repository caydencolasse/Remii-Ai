import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { File } from 'expo-file-system';
import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { ChevronDown, MessageCircle, Mic, Square, VolumeX } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, ConnectionPill } from '@/components/remii';
import { SosButton } from '@/components/sos-button';
import { Steps } from '@/components/steps';
import { Button, DraftTag, IconButton, T } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { ServerError } from '@/lib/answer';
import { send } from '@/lib/chat';
import { useOnline } from '@/lib/network';
import { replyToText, type Reply } from '@/lib/reply';
import { dial } from '@/lib/sos';
import { getSettings } from '@/lib/store/kv';
import { server, useSession } from '@/lib/supabase';

type Phase = 'ready' | 'listening' | 'working' | 'speaking';
const LONGEST = 60_000;

export default function VoiceScreen() {
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const session = useSession();
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const recording = useAudioRecorderState(recorder, 100);
  const [phase, setPhase] = useState<Phase>('ready');
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState<Reply | null>(null);
  const [problem, setProblem] = useState<{ text: string; settings?: boolean } | null>(null);
  const open = useRef(true);

  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
      void Speech.stop();
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    };
  }, []);

  const start = async () => {
    void Speech.stop();
    setProblem(null);
    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setProblem({ text: 'Remii needs the microphone to hear you.', settings: true });
      return;
    }
    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setHeard('');
      setReply(null);
      setPhase('listening');
    } catch {
      setProblem({ text: 'The microphone is not available right now. You can type instead.' });
    }
  };

  const finish = async () => {
    setPhase('working');
    let file: File | null = null;
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!recorder.uri) throw new Error('No recording');
      file = new File(recorder.uri);
      const text = (await server.transcribe(file)).trim();
      if (!open.current) return;
      if (!text) {
        setProblem({ text: 'I did not hear anything. Try again, or type instead.' });
        setPhase('ready');
        return;
      }
      setHeard(text);
      const answer = await send(text);
      if (!open.current) return;
      setReply(answer);
      if (answer && getSettings().readAloud) {
        setPhase('speaking');
        const done = () => {
          if (open.current) setPhase('ready');
        };
        Speech.speak(replyToText({ ...answer, products: [], excerpts: answer.excerpts.slice(0, 1) }), {
          voice: getSettings().voice ?? undefined, onDone: done, onStopped: done, onError: done,
        });
      } else setPhase('ready');
    } catch (e) {
      if (!open.current) return;
      const code = e instanceof ServerError ? e.message : '';
      setProblem({
        text: code === 'no_key' ? 'Voice is not switched on yet. The OpenAI key still has to be added to the Remii server.'
          : code === 'limit' ? "Today's voice limit has been reached. You can still type."
            : 'I could not make out what you said. Check your connection, or type instead.',
      });
      setPhase('ready');
    } finally {
      if (file?.exists) file.delete();
    }
  };

  const tooLong = phase === 'listening' && recording.durationMillis > LONGEST;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stops the recorder at its time limit
    if (tooLong) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tooLong]);

  const blocked = !online ? 'Voice needs a connection for now. You can type, and I will answer from this phone.'
    : session === null ? 'Sign in to talk to Remii. Typing, SOS and guides work without an account.' : null;
  const status = { ready: 'Tap to talk', listening: 'Listening. Tap when you are done.', working: 'Working on it', speaking: 'Tap to stop' }[phase];

  return (
    <View style={[styles.root, { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.xl }]}>
      <View style={styles.top}>
        <IconButton icon={ChevronDown} label="Close voice" onPress={() => router.back()} />
        <ConnectionPill />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Body expression={reply?.expression ?? 'calm'} height={reply ? 150 : 270} />
        {phase === 'listening' ? <Waveform level={recording.metering ?? -60} /> : null}
        {heard ? <T variant="heading" center>{`"${heard}"`}</T> : null}
        {reply ? (
          <View style={styles.reply}>
            {reply.guide && !reply.guide.reviewed ? <DraftTag /> : null}
            {reply.text ? <T variant="heading">{reply.text}</T> : null}
            <Steps steps={reply.steps} large />
            {reply.actions.includes('call988') ? <Button title="Call 988" onPress={() => void dial('988')} /> : null}
            {reply.actions.includes('call911') ? <Button title="Call 911" onPress={() => void dial('911')} /> : null}
          </View>
        ) : null}
        <T color={Colors.textSecondary} center accessibilityLiveRegion="polite">{blocked ?? problem?.text ?? status}</T>
        {problem?.settings ? <Button kind="light" title="Open phone settings" onPress={() => void Linking.openSettings()} /> : null}
        {!blocked || online ? null : <Button kind="light" title="Type instead" onPress={() => router.back()} />}
        {blocked && online ? <Button kind="light" title="Sign in" onPress={() => { router.back(); router.push('/settings/account'); }} /> : null}
      </ScrollView>
      <View style={styles.controls}>
        <IconButton icon={MessageCircle} label="Type instead" size={56} onPress={() => router.back()} />
        <View style={(blocked || phase === 'working') && styles.off}>
          {phase === 'speaking'
            ? <IconButton icon={VolumeX} label="Stop talking" size={76} tone="brand" onPress={() => void Speech.stop()} />
            : <IconButton
                icon={phase === 'listening' ? Square : Mic} size={76} tone="brand"
                label={phase === 'listening' ? 'Done talking' : 'Start talking'}
                disabled={blocked !== null || phase === 'working'}
                onPress={() => void (phase === 'listening' ? finish() : start())}
              />}
        </View>
        <SosButton round />
      </View>
    </View>
  );
}

/** Bars that follow the real microphone level, from about -60 dB (quiet) to 0. */
function Waveform({ level }: { level: number }) {
  const loud = Math.min(1, Math.max(0, (level + 55) / 50));
  return (
    <View style={styles.wave} accessible={false}>
      {[0.3, 0.55, 0.8, 0.5, 1, 0.7, 0.4, 0.8, 0.5, 0.3].map((size, i) => (
        <View key={i} style={[styles.bar, { height: 8 + 52 * size * loud }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.xl },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  content: { flexGrow: 1, justifyContent: 'center', gap: Spacing.lg, paddingVertical: Spacing.lg },
  reply: { gap: Spacing.md },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xxl, paddingTop: Spacing.md },
  off: { opacity: 0.4 },
  wave: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  bar: { width: 6, borderRadius: 3, backgroundColor: Colors.ink },
});
