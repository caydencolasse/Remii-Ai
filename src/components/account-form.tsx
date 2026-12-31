import { useState } from 'react';

import { Button, Field, Segments, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { signIn } from '@/lib/account';

export function AccountForm({ onDone }: { onDone?: () => void }) {
  const [mode, setMode] = useState<'create' | 'sign-in'>('create');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const create = mode === 'create';

  const submit = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setMessage('Check the email address.');
    if (create && password.length < 8) return setMessage('Choose a password with at least 8 characters.');
    setBusy(true);
    setMessage('');
    const result = await signIn(email, password, create);
    setBusy(false);
    if (result === 'ok') return onDone?.();
    if (result === 'check-email') {
      setMode('sign-in');
      return setMessage(`Check ${email.trim()} for a link to confirm your account, then sign in here.`);
    }
    setMessage(result.problem);
  };
  return (
    <>
      <Segments value={mode} onChange={(m) => { setMode(m); setMessage(''); }} options={{ create: 'Create account', 'sign-in': 'Sign in' }} />
      <Field
        label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address"
        textContentType="username" autoComplete="email"
      />
      <Field
        label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
        textContentType={create ? 'newPassword' : 'password'} autoComplete={create ? 'new-password' : 'current-password'}
        hint={create ? 'At least 8 characters. Keep it safe: Remii cannot reset a forgotten password yet.' : undefined}
        onSubmitEditing={() => void submit()}
      />
      {message ? <T color={Colors.red} accessibilityLiveRegion="polite">{message}</T> : null}
      <Button title={create ? 'Create account' : 'Sign in'} busy={busy} disabled={!email || !password} onPress={() => void submit()} />
    </>
  );
}
