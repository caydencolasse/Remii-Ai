import { router } from 'expo-router';

import { AccountForm } from '@/components/account-form';
import { Button, Page, T } from '@/components/ui';
import { useSession } from '@/lib/supabase';

export default function WelcomeAccountScreen() {
  const session = useSession();
  const next = () => router.push('/welcome/permissions');
  return (
    <Page title="Your account" intro="An account turns on online answers, voice and PDF reading. SOS, saved guides, plans and check-ins work without one.">
      {session ? (
        <>
          <T>{`Signed in as ${session.user.email}`}</T>
          <Button title="Continue" onPress={next} />
        </>
      ) : (
        <>
          <AccountForm onDone={next} />
          <Button kind="plain" title="Not now" onPress={next} />
        </>
      )}
    </Page>
  );
}
