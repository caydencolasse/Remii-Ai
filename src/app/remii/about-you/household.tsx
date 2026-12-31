import { router } from 'expo-router';

import { HouseholdForm } from '@/components/household-form';
import { Card, Page, SwitchRow } from '@/components/ui';
import { saveSettings, useSettings } from '@/lib/store/kv';

export default function HouseholdScreen() {
  const { shareHousehold } = useSettings();
  return (
    <Page title="Household" intro="Saved only on this phone.">
      <HouseholdForm onDone={() => router.back()} />
      <Card>
        <SwitchRow
          title="Use this in online answers" value={shareHousehold} onChange={(v) => saveSettings({ shareHousehold: v })} last
          detail="Sends people, pets, vehicle and region to OpenAI with your questions. Medical notes are never sent."
        />
      </Card>
    </Page>
  );
}
