import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

import { getSettings } from '@/lib/store/kv';

/** Reads text with the phone's own voice. Works offline and stops when the screen closes. */
export function useReadAloud() {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => void Speech.stop(), []);
  const toggle = (text: string) => {
    if (speaking) {
      void Speech.stop();
      setSpeaking(false);
      return;
    }
    const done = () => setSpeaking(false);
    Speech.speak(text, { voice: getSettings().voice ?? undefined, onDone: done, onStopped: done, onError: done });
    setSpeaking(true);
  };
  return { speaking, toggle };
}
