import { router } from 'expo-router';

import { send } from '@/lib/chat';
import { setCurrentConversation } from '@/lib/store/chats';

/** Starts a new conversation with a question and shows it. */
export function ask(question: string): void {
  setCurrentConversation(null);
  void send(question);
  router.dismissTo('/');
}
