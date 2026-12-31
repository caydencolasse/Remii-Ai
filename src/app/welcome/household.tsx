import { HouseholdForm } from '@/components/household-form';
import { Button, Page } from '@/components/ui';
import { finishWelcome } from '@/lib/welcome';

export default function WelcomeHouseholdScreen() {
  return (
    <Page title="About you" intro="All optional, and saved only on this phone.">
      <HouseholdForm onDone={finishWelcome} />
      <Button kind="plain" title="Skip" onPress={finishWelcome} />
    </Page>
  );
}
