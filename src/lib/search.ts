/**
 * Finds saved text that matches a question, with no connection and no model.
 * Ranking is BM25, with a small boost for words in the title.
 */
export type Passage = { title: string; text: string; route: string; kind: 'guide' | 'file' | 'chat' };
export type Match = { passage: Passage; score: number; coverage: number };

const STOP = new Set(
  'a an and are as at be been but by can could did do does for from get had has have how i if im in is it its just like me my need of on or our please should so some tell that the their them there they this to too us want was we what when where which who why will with would you your about give any go going keep make use know much many thing really'.split(' '),
);

const stem = (w: string) =>
  w.length > 4 ? w.replace(/ies$/, 'y').replace(/(ing|ers|er|ed|es|s)$/, '') || w : w.replace(/s$/, '');

export function terms(text: string): string[] {
  return (text.toLowerCase().replace(/['\u2019]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

/** Splits long text into readable passages, on paragraph then sentence breaks. */
export function splitText(text: string, size = 600): string[] {
  const parts = text.replace(/\r/g, '').split(/\n\s*\n/).flatMap((p) => {
    const clean = p.replace(/[ \t]+/g, ' ').trim();
    if (clean.length <= size) return [clean];
    return clean.match(new RegExp(`[\\s\\S]{1,${size}}(?=[.!?\\n]\\s|$)[.!?]?|[\\s\\S]{1,${size}}`, 'g')) ?? [clean];
  });
  const out: string[] = [];
  for (const part of parts.map((p) => p.trim()).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last !== undefined && last.length + part.length + 2 <= size) out[out.length - 1] = `${last}\n\n${part}`;
    else out.push(part);
  }
  return out;
}

export function searchPassages(query: string, passages: Passage[], limit = 4): Match[] {
  const wanted = [...new Set(terms(query))];
  if (!wanted.length || !passages.length) return [];
  const docs = passages.map((p) => ({ passage: p, words: terms(p.text), title: new Set(terms(p.title)) }));
  const average = docs.reduce((n, d) => n + d.words.length, 0) / docs.length || 1;
  const rarity = new Map(
    wanted.map((t) => {
      const found = docs.filter((d) => d.title.has(t) || d.words.includes(t)).length;
      return [t, Math.log(1 + (docs.length - found + 0.5) / (found + 0.5))];
    }),
  );
  return docs
    .map(({ passage, words, title }) => {
      let score = 0;
      let hits = 0;
      for (const t of wanted) {
        const count = words.filter((w) => w === t).length;
        if (!count && !title.has(t)) continue;
        hits += 1;
        const idf = rarity.get(t) ?? 0;
        score += idf * ((count * 2.2) / (count + 1.2 * (0.25 + (0.75 * words.length) / average)));
        if (title.has(t)) score += idf * 1.5;
      }
      return { passage, score, coverage: hits / wanted.length };
    })
    // One shared word in a long question is a coincidence, not an answer.
    .filter((m) => m.score > 0 && m.coverage >= 0.34)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
