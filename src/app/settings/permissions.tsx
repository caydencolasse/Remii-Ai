import { PermissionsList } from '@/components/permissions-list';
import { Button, Page } from '@/components/ui';
import { Linking } from 'react-native';

export default function PermissionsScreen() {
  return (
    <Page title="Permissions" intro="Remii works without any of these. Each one adds something.">
      <PermissionsList />
      <Button kind="light" title="Open phone settings" onPress={() => void Linking.openSettings()} />
    </Page>
  );
}
