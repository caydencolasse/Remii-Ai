import { useLocalSearchParams } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { FileText, MessageSquare, Printer } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Share } from 'react-native';

import { Button, Card, Page, SwitchRow, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { planHtml, planText } from '@/lib/plan-export';
import { getPlan } from '@/lib/store/plans';
import { listContacts } from '@/lib/store/records';

export default function SharePlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = useLive(() => getPlan(id), [id]);
  const saved = useLive(listContacts);
  const [withContacts, setWithContacts] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!plan) return <Page title="Share a plan"><T color={Colors.textSecondary}>This plan is no longer saved.</T></Page>;

  const contacts = withContacts ? saved : [];
  const attempt = async (work: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await work();
    } catch (e) {
      // iOS reports closing the print sheet as an error.
      if (!/did not complete|cancel/i.test(String(e))) Alert.alert('That did not work', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };
  const pdf = async () => {
    const { uri } = await Print.printToFileAsync({ html: planHtml(plan, contacts) });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  };
  return (
    <Page title="Share a plan" intro="You choose who gets it. Nothing is sent until you do.">
      <Card><T>{planText(plan, contacts)}</T></Card>
      {saved.length ? (
        <Card><SwitchRow title="Include emergency contacts" detail="Names and phone numbers" value={withContacts} onChange={setWithContacts} last /></Card>
      ) : null}
      <Button icon={FileText} title="Share as a PDF" busy={busy} onPress={() => void attempt(pdf)} />
      <Button kind="light" icon={Printer} title="Print" disabled={busy} onPress={() => void attempt(() => Print.printAsync({ html: planHtml(plan, contacts) }))} />
      <Button kind="light" icon={MessageSquare} title="Send as text" disabled={busy} onPress={() => void attempt(() => Share.share({ message: planText(plan, contacts) }))} />
    </Page>
  );
}
