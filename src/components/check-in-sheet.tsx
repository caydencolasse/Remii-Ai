import { useState } from 'react';
import { Alert } from 'react-native';

import { Button, Field, Sheet, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { scheduleCheckIn } from '@/lib/check-ins';
import { formatWhen } from '@/lib/time';

const at = (days: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};
const choices = () => {
  const now = Date.now();
  return [
    new Date(now + 30 * 60_000), new Date(now + 2 * 3600_000), at(0, 21), at(1, 7), at(1, 18),
  ].filter((d) => d.getTime() > now).sort((a, b) => a.getTime() - b.getTime());
};

export function CheckInSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [question, setQuestion] = useState('');
  const schedule = async (when: Date) => {
    const { notified } = await scheduleCheckIn(when, question.trim() || 'How are things now?');
    setQuestion('');
    onClose();
    if (!notified) Alert.alert('Saved, but notifications are off', 'Remii cannot alert you until you allow notifications in your phone settings.');
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
      <T variant="heading">Schedule a check-in</T>
      <T color={Colors.textSecondary}>Remii will notify you on this phone. It works with no signal. It does not text anyone if you miss it.</T>
      <Field label="What should Remii ask?" value={question} onChangeText={setQuestion} placeholder="How are things now?" maxLength={150} />
      {choices().map((d) => <Button key={d.getTime()} kind="light" title={formatWhen(d.getTime())} onPress={() => void schedule(d)} />)}
    </Sheet>
  );
}
