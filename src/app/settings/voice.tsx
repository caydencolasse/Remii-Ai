import * as Speech from 'expo-speech';
import { Check } from 'lucide-react-native';
import { useEffect, useState } from 'react';

import { Card, Page, Row, SwitchRow, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { saveSettings, useSettings } from '@/lib/store/kv';

export default function VoiceSettingsScreen() {
  const { readAloud, voice } = useSettings();
  const [voices, setVoices] = useState<Speech.Voice[]>([]);
  useEffect(() => {
    let open = true;
    void Speech.getAvailableVoicesAsync().then((all) => {
      if (open) setVoices(all.filter((v) => v.language.startsWith('en')).sort((a, b) => a.name.localeCompare(b.name)));
    }, () => undefined);
    return () => {
      open = false;
      void Speech.stop();
    };
  }, []);

  const choose = (id: string | null) => {
    saveSettings({ voice: id });
    void Speech.stop();
    Speech.speak('Hi, this is Remii.', { voice: id ?? undefined });
  };
  const mark = (on: boolean) => (on ? <Check size={20} color={Colors.green} /> : null);
  return (
    <Page title="Voice" intro="Remii reads aloud with your phone's own voices, so it works with no signal.">
      <Card><SwitchRow title="Read answers aloud" detail="On the voice screen" value={readAloud} onChange={(v) => saveSettings({ readAloud: v })} last /></Card>
      <T variant="secondary" color={Colors.textSecondary}>Tap a voice to hear it</T>
      <Card>
        <Row title="Phone default" right={mark(voice === null)} onPress={() => choose(null)} last={!voices.length} />
        {voices.map((v, i) => (
          <Row key={v.identifier} title={v.name} detail={v.language} right={mark(voice === v.identifier)} onPress={() => choose(v.identifier)} last={i === voices.length - 1} />
        ))}
      </Card>
    </Page>
  );
}
