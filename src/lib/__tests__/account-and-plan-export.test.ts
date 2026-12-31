import { explain } from '@/lib/account';
import { planHtml, planText } from '@/lib/plan-export';
import type { Plan } from '@/lib/store/plans';

jest.mock('@/lib/check-ins', () => ({ cancelAllNotifications: jest.fn() }));
jest.mock('@/lib/supabase', () => ({ supabase: {}, server: {} }));

const plan = {
  id: 'p', title: 'Car <kit>', updatedAt: Date.UTC(2026, 11, 30),
  items: [{ id: 'a', text: 'Water & food', done: true }, { id: 'b', text: 'Blanket', done: false }],
} as unknown as Plan; // only the fields the export reads

test('sign-in problems are explained in plain words', () => {
  expect(explain('invalid_credentials', '')).toBe('That email and password do not match an account.');
  expect(explain('user_already_exists', '')).toMatch(/Sign in instead/);
  expect(explain(undefined, 'Network request failed')).toMatch(/needs a connection/);
  expect(explain('something_new', 'JWT kid mismatch')).toBe('That did not work. Please try again.');
});

test('a plan as text lists items, and contacts only when given', () => {
  expect(planText(plan, [])).toBe('Car <kit>\n\n[x] Water & food\n[ ] Blanket');
  expect(planText(plan, [{ id: 'c', name: 'Sam', phone: '555 010 1234' }])).toMatch(/Emergency contacts\nSam: 555 010 1234$/);
});

test('a printed plan cannot be broken by what someone typed', () => {
  const html = planHtml(plan, []);
  expect(html).toContain('Car &lt;kit&gt;');
  expect(html).toContain('Water &amp; food');
  expect(html).not.toContain('Emergency contacts');
});
