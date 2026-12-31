import type { Plan } from '@/lib/store/plans';
import type { Contact } from '@/lib/store/records';
import { formatDay } from '@/lib/time';

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

export function planText(plan: Plan, contacts: Contact[]): string {
  const items = plan.items.map((i) => `${i.done ? '[x]' : '[ ]'} ${i.text}`);
  const people = contacts.length ? ['', 'Emergency contacts', ...contacts.map((c) => `${c.name}: ${c.phone}`)] : [];
  return [plan.title, '', ...items, ...people].join('\n');
}

/** A one-page sheet to print or save as a PDF. */
export function planHtml(plan: Plan, contacts: Contact[]): string {
  const items = plan.items.map((i) => `<li><span class="box">${i.done ? '&#10003;' : ''}</span>${escape(i.text)}</li>`).join('');
  const people = contacts.length
    ? `<h2>Emergency contacts</h2><ul>${contacts.map((c) => `<li><b>${escape(c.name)}</b>&nbsp; ${escape(c.phone)}</li>`).join('')}</ul>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#161616;margin:40px}
    h1{font-size:28px;margin:0 0 4px}h2{font-size:18px;margin-top:28px}p{color:#5C5B57;margin:0 0 20px}
    ul{list-style:none;padding:0}li{font-size:16px;padding:9px 0;border-bottom:1px solid #E2E0DC}
    .box{display:inline-block;width:18px;height:18px;border:1.5px solid #161616;border-radius:4px;margin-right:12px;text-align:center;line-height:18px;vertical-align:middle}
  </style></head><body><h1>${escape(plan.title)}</h1><p>Updated ${escape(formatDay(plan.updatedAt))}. In an emergency, call 911.</p><ul>${items}</ul>${people}</body></html>`;
}
