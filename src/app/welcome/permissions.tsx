import { router } from 'expo-router';

import { PermissionsList } from '@/components/permissions-list';
import { Button, Page } from '@/components/ui';

export default function WelcomePermissionsScreen() {
  return (
    <Page
      title="What Remii can use" intro="Allow what you want. You can change these later in Settings."
      footer={<Button title="Continue" onPress={() => router.push('/welcome/contacts')} />}>
      <PermissionsList />
    </Page>
  );
}
