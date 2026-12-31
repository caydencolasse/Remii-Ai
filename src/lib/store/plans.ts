import { all, first, run, together } from '@/lib/db';
import { newId } from '@/lib/id';
import { logActivity } from '@/lib/store/records';

export type Area = 'home' | 'vehicle' | 'family' | 'outdoors';
export type PlanItem = { id: string; text: string; done: boolean };
export type Plan = { id: string; title: string; area: Area; updatedAt: number; items: PlanItem[] };
type PlanRow = { id: string; title: string; area: Area; updated_at: number };
type ItemRow = { id: string; plan_id: string; text: string; done: number };

const toPlan = (row: PlanRow, items: ItemRow[]): Plan => ({
  id: row.id, title: row.title, area: row.area, updatedAt: row.updated_at,
  items: items.filter((i) => i.plan_id === row.id).map((i) => ({ id: i.id, text: i.text, done: i.done === 1 })),
});

export function listPlans(): Plan[] {
  const items = all<ItemRow>('SELECT * FROM plan_items ORDER BY position');
  return all<PlanRow>('SELECT * FROM plans ORDER BY updated_at DESC').map((p) => toPlan(p, items));
}

export function getPlan(id: string): Plan | null {
  const row = first<PlanRow>('SELECT * FROM plans WHERE id = ?', [id]);
  return row && toPlan(row, all<ItemRow>('SELECT * FROM plan_items WHERE plan_id = ? ORDER BY position', [id]));
}

const touch = (id: string) => run('UPDATE plans SET updated_at = ? WHERE id = ?', [Date.now(), id]);

export function createPlan(draft: { title: string; area: Area; items: string[] }): string {
  const id = newId();
  const now = Date.now();
  together(() => {
    run('INSERT INTO plans VALUES (?, ?, ?, ?, ?)', [id, draft.title, draft.area, now, now]);
    draft.items.forEach((text, i) => run('INSERT INTO plan_items VALUES (?, ?, ?, 0, ?)', [newId(), id, text, i]));
    logActivity('plan', `Created ${draft.title}`, `${draft.items.length} ${draft.items.length === 1 ? 'item' : 'items'}`);
  });
  return id;
}

export function addPlanItem(planId: string, text: string): void {
  const next = first<{ n: number }>('SELECT COALESCE(MAX(position), -1) + 1 AS n FROM plan_items WHERE plan_id = ?', [planId])?.n ?? 0;
  run('INSERT INTO plan_items VALUES (?, ?, ?, 0, ?)', [newId(), planId, text, next]);
  touch(planId);
}

/** Returns false when the item no longer exists. */
export function setItemDone(itemId: string, done: boolean): boolean {
  const item = first<ItemRow>('SELECT * FROM plan_items WHERE id = ?', [itemId]);
  if (!item) return false;
  run('UPDATE plan_items SET done = ? WHERE id = ?', [done ? 1 : 0, itemId]);
  touch(item.plan_id);
  return true;
}

export function deletePlanItem(itemId: string): void {
  run('DELETE FROM plan_items WHERE id = ?', [itemId]);
}

export function renamePlan(id: string, title: string): void {
  run('UPDATE plans SET title = ? WHERE id = ?', [title, id]);
}

export function deletePlan(id: string): void {
  run('DELETE FROM plans WHERE id = ?', [id]);
}

/** "4 of 6 ready. Still missing: a power bank and water." */
export function planStatus(plan: Plan): string {
  if (!plan.items.length) return 'No items yet.';
  const missing = plan.items.filter((i) => !i.done).map((i) => i.text);
  if (!missing.length) return `All ${plan.items.length} ready.`;
  const named = missing.slice(0, 2).map((t) => t.replace(/[.]+$/, ''));
  const more = missing.length - named.length;
  const rest = more ? `${named.join(', ')} and ${more} more` : named.join(' and ');
  return `${plan.items.length - missing.length} of ${plan.items.length} ready. Still missing: ${rest}.`;
}
