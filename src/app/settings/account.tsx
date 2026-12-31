import { router } from 'expo-router';
import { useState } from 'react';

import { AccountForm } from '@/components/account-form';
import { Button, Card, Page, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { confirm } from '@/lib/account';
import { server, supabase, useSession } from '@/lib/supabase';

export default function AccountScreen() {
  const session = useSession();
  const [problem, setProblem] = useState('');
  const remove = () =>
    confirm('Delete your account?', 'Your sign-in and reports are deleted from the Remii server. What is saved on this phone stays until you erase it.', 'Delete', () => {
      server.deleteAccount()
        .then(() => supabase.auth.signOut({ scope: 'local' }))
        .catch(() => setProblem('Your account was not deleted. Check your connection and try again.'));
    });
  if (session === undefined) return <Page title="Account"><T color={Colors.textSecondary}>Checking</T></Page>;
  if (!session) {
    return (
      <Page title="Account" intro="An account turns on online answers, voice, PDF reading and local events. Your chats and files stay on this phone.">
        <AccountForm onDone={() => router.canGoBack() && router.back()} />
      </Page>
    );
  }
  return (
    <Page title="Account">
      <Card><T variant="heading">Signed in</T><T>{session.user.email}</T></Card>
      <Button kind="light" title="Sign out" onPress={() => void supabase.auth.signOut({ scope: 'local' })} />
      <Button kind="danger" title="Delete account" onPress={remove} />
      {problem ? <T color={Colors.red}>{problem}</T> : null}
    </Page>
  );
}
