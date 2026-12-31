import type { ChatBody, ServerReply } from '../../supabase/functions/remii/logic';
import { checkDanger, DANGER_GUIDE, DANGER_TEXT, type Danger } from '@/lib/danger';
import type { Guide } from '@/lib/guides';
import { makeReply, type Reply } from '@/lib/reply';
import { searchPassages, type Match, type Passage } from '@/lib/search';

export class ServerError extends Error {}

export type Question = Omit<ChatBody, 'context'>;
export type Known = {
  online: boolean;
  signedIn: boolean;
  guides: Guide[];
  /** Imported files and past chats. */
  passages: Passage[];
  ask: (body: ChatBody) => Promise<ServerReply>;
};
export type Answer = {
  reply: Reply;
  /** Changes the person asked for, applied after the answer is saved. */
  effects: Pick<ServerReply, 'plan_updates' | 'check_in' | 'memories'> | null;
};

export function guideReply(guide: Guide, lead?: string): Reply {
  return makeReply({
    origin: 'guide',
    expression: guide.lifeSafety ? 'sober' : 'explaining',
    text: lead ?? guide.summary,
    steps: guide.steps,
    guide: { id: guide.id, title: guide.title, reviewed: guide.reviewed },
    actions: guide.lifeSafety ? ['call911', 'sos'] : [],
  });
}

export function dangerReply(danger: Danger, guides: Guide[]): Reply {
  const guide = guides.find((g) => g.id === DANGER_GUIDE[danger] && g.lifeSafety);
  if (guide) return guideReply(guide, DANGER_TEXT[danger]);
  return makeReply({
    origin: 'fixed', expression: 'sober', text: DANGER_TEXT[danger],
    actions: danger === 'self-harm' ? ['call988', 'call911'] : danger === 'other' ? ['call911', 'call988', 'sos'] : ['call911', 'sos'],
  });
}

const guidePassage = (g: Guide): Passage => ({
  kind: 'guide', title: g.title, route: `/library/${g.id}`, text: [g.summary, ...g.steps, ...g.notes].join('\n'),
});

/** The best this phone can do alone: a matching guide, or matching saved text. */
export function answerFromPhone(question: string, known: Pick<Known, 'guides' | 'passages'>, reason: string, actions: Reply['actions'] = []): Reply {
  const matches = searchPassages(question, [...known.guides.map(guidePassage), ...known.passages]);
  const best = matches[0];
  if (!best) {
    return makeReply({
      origin: 'phone', actions,
      text: `${reason} Nothing saved on this phone covers it.${known.guides.length ? ` The saved guides cover: ${known.guides.map((g) => g.title.toLowerCase()).join(', ')}.` : ''}`,
    });
  }
  const guide = best.passage.kind === 'guide' ? known.guides.find((g) => `/library/${g.id}` === best.passage.route) : undefined;
  if (guide) {
    const reply = guideReply(guide, `${reason} This is from your saved guide, ${guide.title}.`);
    return { ...reply, actions: [...reply.actions, ...actions] };
  }
  const excerpts = matches.filter((m) => m.passage.kind !== 'guide').slice(0, 3)
    .map(({ passage }) => ({ title: passage.title, text: passage.text, route: passage.route }));
  return makeReply({ origin: 'phone', expression: 'explaining', actions, excerpts, text: `${reason} Here is what I found on this phone.` });
}

const FAILED: Record<string, string> = {
  no_key: 'Online answers are not switched on yet. The OpenAI key still has to be added to the Remii server.',
  openai_key: 'Online answers are not working. OpenAI did not accept the key on the Remii server.',
  openai_credit: 'Online answers have stopped. The OpenAI account behind Remii is out of credit.',
  limit: 'Today\'s limit for online answers has been reached.',
  sign_in: 'Your sign-in has expired.',
};
const NO_CONNECTION = "I can't check that without a connection.";

export async function answer(q: Question, known: Known): Promise<Answer> {
  const asked = q.messages[q.messages.length - 1]?.content ?? '';
  const danger = checkDanger(asked);
  if (danger) return { reply: dangerReply(danger, known.guides), effects: null };

  const fromPhone = (reason: string, actions: Reply['actions']): Answer => ({
    reply: answerFromPhone(asked, known, reason, actions), effects: null,
  });
  if (!known.online) return fromPhone(NO_CONNECTION, ['retry']);
  if (!known.signedIn) return fromPhone('Sign in for online answers.', ['sign_in']);

  // Life-safety guides are left out so the model cannot reword them.
  const context: Match[] = searchPassages(asked, [
    ...known.guides.filter((g) => !g.lifeSafety).map(guidePassage), ...known.passages,
  ]);
  let r: ServerReply;
  try {
    r = await known.ask({ ...q, context: context.map(({ passage }) => ({ source: passage.title, text: passage.text })) });
  } catch (e) {
    const code = e instanceof ServerError ? e.message : '';
    return fromPhone(FAILED[code] ?? "I couldn't reach the Remii server.", code === 'sign_in' ? ['sign_in'] : ['retry']);
  }
  if (r.life_safety) {
    const guide = known.guides.find((g) => g.lifeSafety && searchPassages(asked, [guidePassage(g)]).some((m) => m.coverage >= 0.5));
    return { reply: guide ? guideReply(guide) : dangerReply('other', known.guides), effects: null };
  }
  return {
    effects: { plan_updates: r.plan_updates, check_in: r.check_in, memories: r.memories },
    reply: makeReply({
      origin: 'online',
      expression: r.products.length || r.steps.length ? 'explaining' : r.plan ? 'happy' : 'calm',
      text: r.text, steps: r.steps, products: r.products, plan: r.plan, suggestions: r.suggestions, sources: r.sources,
    }),
  };
}
