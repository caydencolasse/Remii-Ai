import { all, first, run } from '@/lib/db';
import { newId } from '@/lib/id';
import { replyToText, type Reply } from '@/lib/reply';
import { getValue, setValue } from '@/lib/store/kv';

export type Message = { id: string; role: 'user' | 'remii'; text: string; image: string | null; reply: Reply | null; createdAt: number };
export type Conversation = { id: string; title: string; updated_at: number };
type Row = { id: string; role: 'user' | 'remii'; text: string; image: string | null; reply: string | null; created_at: number };

const toMessage = (r: Row): Message => ({
  id: r.id, role: r.role, text: r.text, image: r.image, reply: r.reply ? (JSON.parse(r.reply) as Reply) : null, createdAt: r.created_at,
});

export const listConversations = (search = '') =>
  all<Conversation>(
    `SELECT id, title, updated_at FROM conversations c WHERE ? = '' OR title LIKE ? ESCAPE '\\'
       OR EXISTS (SELECT 1 FROM messages m WHERE m.conversation_id = c.id AND m.text LIKE ? ESCAPE '\\')
     ORDER BY updated_at DESC`,
    [search, like(search), like(search)],
  );
const like = (s: string) => `%${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export const getMessages = (conversationId: string): Message[] =>
  all<Row>('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at, rowid', [conversationId]).map(toMessage);

export function getCurrentConversation(): string | null {
  const id = getValue<string | null>('conversation', null);
  return id && first('SELECT id FROM conversations WHERE id = ?', [id]) ? id : null;
}
export const setCurrentConversation = (id: string | null) => setValue('conversation', id);

export function startConversation(title: string): string {
  const id = newId();
  const now = Date.now();
  const short = title.length > 60 ? `${title.slice(0, 57).trimEnd()}...` : title;
  run('INSERT INTO conversations VALUES (?, ?, ?, ?)', [id, short, now, now]);
  setCurrentConversation(id);
  return id;
}

export function addMessage(conversationId: string, m: { role: 'user' | 'remii'; text: string; image?: string | null; reply?: Reply }): string {
  const id = newId();
  const now = Date.now();
  run('INSERT INTO messages VALUES (?, ?, ?, ?, ?, ?, ?)', [
    id, conversationId, m.role, m.text, m.image ?? null, m.reply ? JSON.stringify(m.reply) : null, now,
  ]);
  run('UPDATE conversations SET updated_at = ? WHERE id = ?', [now, conversationId]);
  return id;
}

export function updateReply(messageId: string, reply: Reply): void {
  run('UPDATE messages SET reply = ?, text = ? WHERE id = ?', [JSON.stringify(reply), replyToText(reply), messageId]);
}

export const deleteMessage = (id: string) => run('DELETE FROM messages WHERE id = ?', [id]);
export const deleteConversation = (id: string) => run('DELETE FROM conversations WHERE id = ?', [id]);

/** Questions and answers from other conversations, for offline search. */
export function pastExchanges(exceptConversation: string | null): { question: string; answer: string; conversationId: string }[] {
  const rows = all<Row & { conversation_id: string }>(
    'SELECT * FROM messages WHERE conversation_id IS NOT ? ORDER BY conversation_id, created_at, rowid LIMIT 2000',
    [exceptConversation],
  );
  return rows.flatMap((row, i) => {
    const next = rows[i + 1];
    if (row.role !== 'user' || !next?.reply || next.conversation_id !== row.conversation_id) return [];
    // Only model answers are worth finding again. Guide text is searched directly.
    if ((JSON.parse(next.reply) as Reply).origin !== 'online') return [];
    return [{ question: row.text, answer: next.text, conversationId: row.conversation_id }];
  });
}
