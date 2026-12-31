import { router } from 'expo-router';

import { saveSettings } from '@/lib/store/kv';

/** Ends first-run setup and shows Chat, with no welcome screens left to swipe back to. */
export function finishWelcome(): void {
  saveSettings({ welcomed: true });
  if (router.canDismiss()) router.dismissAll();
  router.replace('/');
}
