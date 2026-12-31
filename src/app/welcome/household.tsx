import { HouseholdForm } from '@/components/household-form';
import { Button, Page } from '@/components/ui';
import { saveSettings } from '@/lib/store/kv';

export default function WelcomeHouseholdScreen() {
  // The root layout swaps the welcome screens for the app once this is saved.
  const finish = () => saveSettings({ welcomed: true });
  return (
    <Page title="About you" intro="All optional, and saved only on this phone.">
      <HouseholdForm onDone={finish} />
      <Button kind="plain" title="Skip" onPress={finish} />
    </Page>
  );
}
