import { router } from 'expo-router';
import { MessageSquare, Phone } from 'lucide-react-native';
import { useEffect, useState } from 'react';

import { Avatar } from '@/components/remii';
import { Button, Card, Page, Row, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { coordinates, dial, findPlace, textContacts, type Place, type TextResult } from '@/lib/sos';
import { listContacts } from '@/lib/store/records';

const RESULT: Record<TextResult, string> = {
  sent: 'Your phone sent the text. If nobody answers soon, call 911.',
  cancelled: 'The text was not sent.',
  unknown: 'Check Messages to make sure the text went out.',
  unavailable: 'This device cannot send texts. Call instead.',
};

export default function AlertContactsScreen() {
  const contacts = useLive(listContacts);
  const [place, setPlace] = useState<Place | null | undefined>(undefined);
  const [result, setResult] = useState<TextResult | null>(null);

  useEffect(() => {
    let open = true;
    void findPlace().then((p) => open && setPlace(p));
    return () => {
      open = false;
    };
  }, []);

  const text = async () => setResult(await textContacts(contacts, place ?? null).catch((): TextResult => 'unavailable'));
  return (
    <Page title="Alert my contacts" footer={<Button kind="light" icon={Phone} title="Call 911" onPress={() => void dial('911')} />}>
      <Avatar expression="sober" />
      <Card>
        <T variant="heading">{result ? RESULT[result] : 'Open the text, then press send. Remii cannot send it for you.'}</T>
        <T color={Colors.textSecondary}>
          {place === undefined ? 'Finding your location. You do not have to wait.'
            : place ? `Your location will be included: ${coordinates(place)}` : 'Your location is not available, so the text will say so.'}
        </T>
      </Card>
      <Button icon={MessageSquare} title={result ? 'Open the text again' : 'Open the text'} onPress={() => void text()} disabled={!contacts.length} />
      <Card>
        {contacts.map((c, i) => (
          <Row key={c.id} icon={Phone} title={`Call ${c.name}`} detail={c.phone} last={i === contacts.length - 1} onPress={() => void dial(c.phone)} />
        ))}
        {contacts.length ? null : <Row title="Add an emergency contact" last onPress={() => router.push('/settings/contacts')} />}
      </Card>
    </Page>
  );
}
