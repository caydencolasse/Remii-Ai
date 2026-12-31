import { makeReply } from '@/lib/reply';
import { addMessage, getCurrentConversation, getMessages, listConversations, deleteConversation, pastExchanges, startConversation } from '@/lib/store/chats';
import { getHousehold, householdForServer, saveHousehold } from '@/lib/store/kv';
import { addPlanItem, createPlan, getPlan, planStatus, setItemDone } from '@/lib/store/plans';
import { addMemory, eraseAll, isPhoneNumber, listMemories } from '@/lib/store/records';

beforeEach(() => eraseAll());

it('tracks what a plan still needs', () => {
  const id = createPlan({ title: 'Car kit', area: 'vehicle', items: ['Water', 'Blanket.'] });
  addPlanItem(id, 'Flashlight');
  setItemDone(getPlan(id)!.items[0].id, true);
  expect(getPlan(id)!.items.map((i) => i.text)).toEqual(['Water', 'Blanket.', 'Flashlight']);
  expect(planStatus(getPlan(id)!)).toBe('1 of 3 ready. Still missing: Blanket and Flashlight.');
  expect(setItemDone('nope', true)).toBe(false);
});

it('keeps chats, finds them again, and forgets deleted ones', () => {
  const id = startConversation('Generator');
  addMessage(id, { role: 'user', text: 'What oil?' });
  addMessage(id, { role: 'remii', text: '10W-30, 100% synthetic', reply: makeReply({ origin: 'online', text: '10W-30' }) });
  expect(getMessages(id).map((m) => m.role)).toEqual(['user', 'remii']);
  expect(pastExchanges(null)).toEqual([{ question: 'What oil?', answer: '10W-30, 100% synthetic', conversationId: id }]);
  expect(pastExchanges(id)).toEqual([]);
  expect(listConversations('100%')).toHaveLength(1);
  expect(listConversations('_zz')).toHaveLength(0);
  deleteConversation(id);
  expect(getCurrentConversation()).toBeNull();
  expect(getMessages(id)).toEqual([]);
});

it('does not save the same memory twice', () => {
  expect(addMemory('Has a dog')).toBe(true);
  expect(addMemory('has a dog ')).toBe(false);
  expect(listMemories()).toHaveLength(1);
});

it('never sends medical notes, and sends nothing until allowed', () => {
  saveHousehold({ people: 'Two adults', pets: '', vehicle: 'Tacoma', region: '', medical: 'Insulin', updatedAt: null });
  expect(householdForServer(getHousehold(), false)).toBe('');
  expect(householdForServer(getHousehold(), true)).toBe('People: Two adults. Vehicle: Tacoma');
});

it('checks phone numbers', () => {
  expect(isPhoneNumber('(530) 555-0100')).toBe(true);
  expect(isPhoneNumber('call mom')).toBe(false);
});
