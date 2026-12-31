import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';

import { Button, Field, Page, T } from '@/components/ui';
import { supabase, useSession } from '@/lib/supabase';

export default function ReportScreen() {
  const session = useSession();
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'failed'>('idle');
  const submit = async () => {
    setState('busy');
    const version = `${Constants.expoConfig?.version ?? '?'} ${Platform.OS} ${Platform.Version ?? ''}`.trim();
    const { error } = await supabase.from('issue_reports').insert({ message: text.trim(), app_version: version });
    setState(error ? 'failed' : 'sent');
    if (!error) setText('');
  };
  return (
    <Page title="Report an issue" intro="Sends what you write here, your account and your app version to the Remii team. Nothing else is attached.">
      {session ? (
        <>
          <Field label="What went wrong?" value={text} onChangeText={(t) => { setText(t); setState('idle'); }} multiline maxLength={4000} />
          <Button title="Send report" busy={state === 'busy'} disabled={!text.trim()} onPress={() => void submit()} />
          {state === 'sent' ? <T>Sent. Thank you.</T> : null}
          {state === 'failed' ? <T>That did not send. Check your connection and try again.</T> : null}
        </>
      ) : <><T>Sign in to send a report.</T><Button title="Sign in" onPress={() => router.push('/settings/account')} /></>}
    </Page>
  );
}
