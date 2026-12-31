import { Alert } from 'react-native';

import { cancelAllNotifications } from '@/lib/check-ins';
import { deleteAllFiles } from '@/lib/files';
import { eraseAll } from '@/lib/store/records';
import { supabase } from '@/lib/supabase';

export type SignInResult = 'ok' | 'check-email' | { problem: string };

/** Turns a sign-in error into words a person can act on. */
export function explain(code: string | undefined, message: string): string {
  switch (code) {
    case 'invalid_credentials': return 'That email and password do not match an account.';
    case 'user_already_exists':
    case 'email_exists': return 'That email already has an account. Sign in instead.';
    case 'weak_password': return 'Choose a longer password, at least 8 characters.';
    case 'email_not_confirmed': return 'Open the link in the email we sent you, then sign in.';
    case 'email_address_invalid':
    case 'validation_failed': return 'Check the email address.';
    case 'email_address_not_authorized': return 'Remii cannot send email to that address yet. Email confirmation has to be switched off for testing.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit': return 'Too many tries. Wait a few minutes, then try again.';
  }
  return /network|fetch|timed? ?out|connection/i.test(message) ? 'Signing in needs a connection. SOS and saved guides still work.' : 'That did not work. Please try again.';
}

export async function signIn(email: string, password: string, create: boolean): Promise<SignInResult> {
  try {
    const details = { email: email.trim(), password };
    const { data, error } = create ? await supabase.auth.signUp(details) : await supabase.auth.signInWithPassword(details);
    if (error) return { problem: explain(error.code, error.message) };
    // With email confirmation on, a repeat sign-up gives a user with no identities and sends nothing.
    if (create && data.user?.identities?.length === 0) return { problem: explain('email_exists', '') };
    return data.session ? 'ok' : 'check-email';
  } catch (e) {
    return { problem: explain(undefined, String(e)) };
  }
}

/** Removes everything Remii has saved on this phone and signs out. */
export async function eraseEverything(): Promise<void> {
  await cancelAllNotifications().catch(() => undefined);
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
  deleteAllFiles();
  eraseAll();
}

export const confirm = (title: string, detail: string, action: string, then: () => void) =>
  Alert.alert(title, detail, [{ text: 'Cancel', style: 'cancel' }, { text: action, style: 'destructive', onPress: then }]);
