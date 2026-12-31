import type { ServerReply } from '../../../supabase/functions/remii/logic';
import { answer, ServerError, type Known, type Question } from '@/lib/answer';
import { GUIDES } from '@/lib/guides';

const q = (content: string): Question => ({ messages: [{ role: 'user', content }], memories: [], household: '', plans: [], image: null, now: '' });
const served: ServerReply = {
  life_safety: false, text: 'Hello', steps: [], products: [], plan: null, plan_updates: [], check_in: null, memories: ['Has a dog'], suggestions: [], sources: [],
};
const known = (k: Partial<Known> = {}) => {
  const ask = jest.fn(async () => served);
  return { online: true, signedIn: true, guides: GUIDES, passages: [], ask, ...k };
};

it('shows guide steps word for word in danger and never calls the model', async () => {
  const k = known();
  const { reply } = await answer(q("I'm trapped in my car"), k);
  expect(k.ask).not.toHaveBeenCalled();
  expect(reply.steps).toEqual(GUIDES.find((g) => g.id === 'vehicle-escape')!.steps);
  expect(reply.actions).toContain('call911');
});

it('does not invent first aid when no guide exists', async () => {
  const { reply } = await answer(q('my dad is choking'), known());
  expect(reply.steps).toEqual([]);
  expect(reply.text).toMatch(/Call 911 now/);
});

it('answers online and passes on what to save', async () => {
  const { reply, effects } = await answer(q('hello there'), known());
  expect(reply).toMatchObject({ origin: 'online', text: 'Hello' });
  expect(effects?.memories).toEqual(['Has a dog']);
});

it('uses a saved guide with no signal', async () => {
  const k = known({ online: false });
  const { reply } = await answer(q('The power is out, what do I do?'), k);
  expect(k.ask).not.toHaveBeenCalled();
  expect(reply.guide?.id).toBe('power-outage');
  expect(reply.text).toMatch(/can't check that without a connection/);
});

it('quotes a saved file with no signal', async () => {
  const passages = [{ kind: 'file' as const, title: 'Cabin', route: '/library/1', text: 'Water shutoff is behind the shed.' }];
  const { reply } = await answer(q('where is the water shutoff'), known({ online: false, passages }));
  expect(reply.excerpts[0].text).toBe(passages[0].text);
});

it('falls back to the phone when the server fails, and says why', async () => {
  const lost = await answer(q('is my power out'), known({ ask: async () => { throw new TypeError('network'); } }));
  expect(lost.reply.text).toMatch(/couldn't reach/);
  expect(lost.reply.guide?.id).toBe('power-outage');
  const noKey = await answer(q('zzz'), known({ ask: async () => { throw new ServerError('no_key'); } }));
  expect(noKey.reply.text).toMatch(/OpenAI key/);
});

it('replaces an answer the server flagged as life safety with fixed text', async () => {
  const { reply } = await answer(q('my kid feels funny after the pool'), known({ ask: async () => ({ ...served, life_safety: true, text: 'x' }) }));
  expect(reply).toMatchObject({ origin: 'fixed', steps: [] });
  expect(reply.actions).toContain('call911');
});

it('keeps life-safety guides out of what the model can reword', async () => {
  const ask = jest.fn(async (_body: unknown) => served);
  await answer(q('what is a good vehicle seatbelt tool to buy'), known({ ask }));
  expect(JSON.stringify(ask.mock.calls[0][0])).not.toContain('Trapped in a vehicle');
});
