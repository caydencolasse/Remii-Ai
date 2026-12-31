import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Avatar } from '@/components/remii';
import { SosButton } from '@/components/sos-button';
import { Button, Field, Page, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { send } from '@/lib/chat';
import { endCheckIn } from '@/lib/check-ins';
import { useLive } from '@/lib/db';
import { getCheckIn } from '@/lib/store/records';
import { formatWhen } from '@/lib/time';

export default function CheckInScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const checkIn = useLive(() => getCheckIn(id), [id]);
  const [text, setText] = useState('');
  // Whether it was already due when the screen opened.
  const [openedAt] = useState(() => Date.now());

  if (!checkIn) return <Page title="Check-in"><T color={Colors.textSecondary}>This check-in is no longer saved.</T></Page>;
  const home = () => router.dismissTo('/');
  const finish = async (answer: string) => {
    await endCheckIn(id, 'answered', answer);
    home();
  };
  const tell = async () => {
    const question = checkIn.question;
    await endCheckIn(id, 'answered', text);
    void send(`You asked: "${question}" ${text.trim()}`);
    home();
  };
  return (
    <Page title={checkIn.question} intro={`Check-in for ${formatWhen(checkIn.at)}`}>
      <Avatar expression="attention" />
      {checkIn.status !== 'scheduled' ? <T>{checkIn.status === 'answered' ? 'You have answered this one.' : 'This one was cancelled.'}</T> : (
        <>
          <Button title="I'm okay" onPress={() => void finish("I'm okay")} />
          <Field label="Or tell Remii how it is going" value={text} onChangeText={setText} multiline maxLength={1000} />
          <Button kind="light" title="Tell Remii" disabled={!text.trim()} onPress={() => void tell()} />
          <SosButton />
          {checkIn.at > openedAt ? <Button kind="danger" title="Cancel this check-in" onPress={() => void endCheckIn(id, 'cancelled').then(home)} /> : null}
        </>
      )}
    </Page>
  );
}
