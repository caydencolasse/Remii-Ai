import { router } from 'expo-router';

import { ContactsForm } from '@/components/contacts-form';
import { Button, Page } from '@/components/ui';

export default function WelcomeContactsScreen() {
  return (
    <Page
      title="Who should we text?" intro="In an emergency, Remii opens a text to these people with your location. You press send. Saved only on this phone."
      footer={<Button title="Continue" onPress={() => router.push('/welcome/household')} />}>
      <ContactsForm />
    </Page>
  );
}
