import { ContactsForm } from '@/components/contacts-form';
import { Page } from '@/components/ui';

export default function ContactsScreen() {
  return (
    <Page title="Emergency contacts" intro="In an emergency, Remii opens a text to these people with your location. You press send. Saved only on this phone.">
      <ContactsForm />
    </Page>
  );
}
