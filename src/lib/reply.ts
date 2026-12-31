import type { ProductCard, PlanDraft } from '../../supabase/functions/remii/logic';

export type { ProductCard, PlanDraft };
export type Expression = 'calm' | 'happy' | 'attention' | 'explaining' | 'sober' | 'welcome' | 'wink';
export type Action = 'call911' | 'call988' | 'sos' | 'sign_in' | 'retry';

/** One answer from Remii, as shown in chat and saved on the phone. */
export type Reply = {
  /** Where the words came from. `fixed` text is written in the app. */
  origin: 'online' | 'guide' | 'phone' | 'fixed';
  expression: Expression;
  text: string;
  steps: string[];
  /** The guide the steps were copied from. */
  guide: { id: string; title: string; reviewed: boolean } | null;
  excerpts: { title: string; text: string; route: string }[];
  products: ProductCard[];
  plan: PlanDraft | null;
  /** Set once the plan has been saved. */
  planId: string | null;
  checkInId: string | null;
  /** Small notes on what Remii did, such as saving a memory. */
  notes: string[];
  suggestions: string[];
  sources: { title: string; url: string }[];
  actions: Action[];
};

export const makeReply = (r: Partial<Reply> & Pick<Reply, 'origin' | 'text'>): Reply => ({
  expression: 'calm', steps: [], guide: null, excerpts: [], products: [], plan: null, planId: null,
  checkInId: null, notes: [], suggestions: [], sources: [], actions: [], ...r,
});

/** The reply as plain text, for search, copying and reading aloud. */
export function replyToText(r: Reply): string {
  return [
    r.text,
    ...r.steps.map((s, i) => `${i + 1}. ${s}`),
    ...r.excerpts.map((e) => `${e.title}: ${e.text}`),
    ...r.products.map((p) => `${p.title}, ${p.price}. ${p.reason}`),
    ...(r.plan ? [`${r.plan.title}: ${r.plan.items.join(', ')}`] : []),
  ].filter(Boolean).join('\n');
}
