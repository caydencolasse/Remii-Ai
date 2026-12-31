import { File } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import { answer, type Answer } from '@/lib/answer';
import { scheduleCheckIn } from '@/lib/check-ins';
import { fileUri } from '@/lib/files';
import { GUIDES } from '@/lib/guides';
import { isOnline } from '@/lib/network';
import type { Reply } from '@/lib/reply';
import { replyToText } from '@/lib/reply';
import { splitText, type Passage } from '@/lib/search';
import { server, supabase } from '@/lib/supabase';
import {
  addMessage, deleteMessage, getCurrentConversation, getMessages, pastExchanges, startConversation, updateReply,
} from '@/lib/store/chats';
import { getHousehold, getSettings, householdForServer } from '@/lib/store/kv';
import { createPlan, listPlans, setItemDone } from '@/lib/store/plans';
import { addMemory, listDocuments, listMemories, logActivity } from '@/lib/store/records';
import { formatWhen, futureTime, localNow } from '@/lib/time';

/** The conversation Remii is answering in, or null. */
let answering: string | null = null;
const listeners = new Set<() => void>();
const setAnswering = (id: string | null) => {
  answering = id;
  listeners.forEach((l) => l());
};
export const useAnswering = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => answering, () => null);

/** Everything saved on the phone that can be searched, apart from guides. */
export function savedPassages(exceptConversation: string | null): Passage[] {
  const files = listDocuments().filter((d) => d.kind !== 'photo').flatMap((d) =>
    splitText(d.text).map((text): Passage => ({ kind: 'file', title: d.title, text, route: `/library/${d.id}` })));
  const chats = getSettings().memory
    ? pastExchanges(exceptConversation).map((x): Passage => ({
        kind: 'chat', title: x.question, text: x.answer.slice(0, 900), route: `/history?open=${x.conversationId}`,
      }))
    : [];
  return [...files, ...chats];
}

const asDataUrl = async (name: string) => `data:image/jpeg;base64,${await new File(fileUri(name)).base64()}`;

async function applyEffects(reply: Reply, effects: NonNullable<Answer['effects']>): Promise<Reply> {
  const next = { ...reply, notes: [...reply.notes] };
  const ticked = effects.plan_updates.filter((u) => setItemDone(u.item_id, u.done)).length;
  if (ticked) {
    next.notes.push(`Updated ${ticked} plan ${ticked === 1 ? 'item' : 'items'}`);
    logActivity('plan', 'Updated your plans', `${ticked} ${ticked === 1 ? 'item' : 'items'} from chat`);
  }
  if (getSettings().memory) effects.memories.forEach((m) => addMemory(m) && next.notes.push(`Remembered: ${m}`));
  const at = effects.check_in && futureTime(effects.check_in.at);
  if (effects.check_in && at) {
    const { id, notified } = await scheduleCheckIn(at, effects.check_in.question);
    next.checkInId = id;
    next.notes.push(notified
      ? `Check-in set for ${formatWhen(at.getTime())}`
      : `Check-in saved for ${formatWhen(at.getTime())}, but notifications are off, so I can't alert you`);
  }
  return next;
}

/** Asks Remii something. The question is saved first, so it is never lost. */
export async function send(text: string, image: string | null = null): Promise<Reply | null> {
  const content = text.trim();
  if (!content || answering) return null;
  const conversation = getCurrentConversation() ?? startConversation(content);
  addMessage(conversation, { role: 'user', text: content, image });
  return respond(conversation);
}

/** Answers the last question again, for example once the signal is back. */
export async function retry(): Promise<Reply | null> {
  const conversation = getCurrentConversation();
  if (!conversation || answering) return null;
  const last = getMessages(conversation).at(-1);
  if (last?.role === 'remii') deleteMessage(last.id);
  return respond(conversation);
}

async function respond(conversation: string): Promise<Reply> {
  setAnswering(conversation);
  try {
    const messages = getMessages(conversation);
    const last = messages[messages.length - 1];
    const settings = getSettings();
    const { data } = await supabase.auth.getSession();
    const online = await isOnline();
    const result = await answer(
      {
        messages: messages.map((m) => ({ role: m.role === 'user' ? 'user' as const : 'assistant' as const, content: m.text })).slice(-16),
        memories: settings.memory ? listMemories().map((m) => m.text) : [],
        household: householdForServer(getHousehold(), settings.shareHousehold),
        plans: listPlans(),
        image: last.image && online && data.session ? await asDataUrl(last.image).catch(() => null) : null,
        now: localNow(),
      },
      {
        online, signedIn: data.session !== null, guides: GUIDES, passages: savedPassages(conversation), ask: server.chat,
      },
    );
    const reply = result.effects ? await applyEffects(result.reply, result.effects) : result.reply;
    addMessage(conversation, { role: 'remii', text: replyToText(reply), reply });
    if (reply.origin === 'guide' || reply.origin === 'phone') {
      logActivity('offline', 'Answered from this phone', reply.guide ? `From the guide ${reply.guide.title}` : 'From what you have saved');
    }
    return reply;
  } finally {
    setAnswering(null);
  }
}

/** Saves the plan Remii suggested in a message. */
export function savePlan(messageId: string, reply: Reply): string | null {
  if (!reply.plan || reply.planId) return reply.planId;
  const planId = createPlan(reply.plan);
  updateReply(messageId, { ...reply, planId });
  return planId;
}
