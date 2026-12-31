import { router } from 'expo-router';
import { Clock } from 'lucide-react-native';
import { useState } from 'react';

import { CheckInSheet } from '@/components/check-in-sheet';
import { Button, Card, Page, Row, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { listCheckIns } from '@/lib/store/records';
import { formatWhen } from '@/lib/time';

export default function CheckInsScreen() {
  const checkIns = useLive(listCheckIns);
  const [open, setOpen] = useState(false);
  return (
    <Page title="Check-ins and alerts" intro="Check-ins are notifications on this phone. They work with no signal.">
      {checkIns.length ? (
        <Card>
          {checkIns.map((c, i) => (
            <Row
              key={c.id} icon={Clock} title={c.question} last={i === checkIns.length - 1} onPress={() => router.push(`/check-in/${c.id}`)}
              detail={`${formatWhen(c.at)}${c.notification_id ? '' : '. Notifications were off'}`}
            />
          ))}
        </Card>
      ) : <T color={Colors.textSecondary}>No check-ins scheduled.</T>}
      <Button title="Schedule a check-in" onPress={() => setOpen(true)} />
      <Button kind="light" title="What Remii watches" onPress={() => router.push('/briefing/settings')} />
      <T variant="secondary" color={Colors.textSecondary}>If you miss a check-in, Remii does not text anyone. A phone app cannot send a text without you.</T>
      <CheckInSheet visible={open} onClose={() => setOpen(false)} />
    </Page>
  );
}
