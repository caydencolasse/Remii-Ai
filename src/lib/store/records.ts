import { all, first, run, TABLES, together } from '@/lib/db';
import { newId } from '@/lib/id';

export type Activity = { id: string; kind: string; title: string; detail: string; created_at: number };
export const listActivity = () => all<Activity>('SELECT * FROM activity ORDER BY created_at DESC LIMIT 200');
export function logActivity(kind: string, title: string, detail: string): void {
  run('INSERT INTO activity VALUES (?, ?, ?, ?, ?)', [newId(), kind, title, detail, Date.now()]);
}

export type Memory = { id: string; text: string; created_at: number };
export const listMemories = () => all<Memory>('SELECT * FROM memories ORDER BY created_at DESC');
export const deleteMemory = (id: string) => run('DELETE FROM memories WHERE id = ?', [id]);
/** Returns false when it was already known. */
export function addMemory(text: string): boolean {
  const clean = text.trim();
  if (!clean || first('SELECT id FROM memories WHERE lower(text) = lower(?)', [clean])) return false;
  run('INSERT INTO memories VALUES (?, ?, ?)', [newId(), clean, Date.now()]);
  return true;
}

export type Contact = { id: string; name: string; phone: string };
export const listContacts = () => all<Contact>('SELECT id, name, phone FROM contacts ORDER BY created_at');
export const deleteContact = (id: string) => run('DELETE FROM contacts WHERE id = ?', [id]);
export const addContact = (name: string, phone: string) =>
  run('INSERT INTO contacts VALUES (?, ?, ?, ?)', [newId(), name.trim(), phone.trim(), Date.now()]);
export const isPhoneNumber = (phone: string) => /^\+?[\d\s().-]+$/.test(phone.trim()) && phone.replace(/\D/g, '').length >= 7;

export type Document = { id: string; kind: 'text' | 'pdf' | 'photo'; title: string; file: string | null; text: string; created_at: number };
export const listDocuments = () => all<Document>('SELECT * FROM documents ORDER BY created_at DESC');
export const getDocument = (id: string) => first<Document>('SELECT * FROM documents WHERE id = ?', [id]);
export function addDocument(d: Omit<Document, 'id' | 'created_at'>): string {
  const id = newId();
  run('INSERT INTO documents VALUES (?, ?, ?, ?, ?, ?)', [id, d.kind, d.title, d.file, d.text, Date.now()]);
  return id;
}
export const removeDocumentRow = (id: string) => run('DELETE FROM documents WHERE id = ?', [id]);

export type CheckIn = {
  id: string; at: number; question: string; notification_id: string | null;
  status: 'scheduled' | 'answered' | 'cancelled'; answer: string | null; created_at: number;
};
export const listCheckIns = () => all<CheckIn>("SELECT * FROM check_ins WHERE status = 'scheduled' ORDER BY at");
export const getCheckIn = (id: string) => first<CheckIn>('SELECT * FROM check_ins WHERE id = ?', [id]);
export function addCheckIn(id: string, at: number, question: string, notificationId: string | null): void {
  run("INSERT INTO check_ins VALUES (?, ?, ?, ?, 'scheduled', NULL, ?)", [id, at, question, notificationId, Date.now()]);
}
export const closeCheckIn = (id: string, status: 'answered' | 'cancelled', answer: string | null) =>
  run('UPDATE check_ins SET status = ?, answer = ? WHERE id = ?', [status, answer, id]);

/** Erases everything Remii has saved on this phone. */
export const eraseAll = () => together(() => TABLES.forEach((t) => run(`DELETE FROM ${t}`)));
