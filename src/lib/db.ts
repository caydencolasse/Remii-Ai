import { openDatabaseSync, type SQLiteBindParams, type SQLiteDatabase } from 'expo-sqlite';
import { useMemo, useSyncExternalStore } from 'react';

/**
 * Everything the person saves lives in this one database, on the phone.
 * Each entry in MIGRATIONS runs once, in order. Add new ones; never edit old ones.
 */
const MIGRATIONS = [
  `CREATE TABLE conversations (id TEXT PRIMARY KEY, title TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
   CREATE TABLE messages (id TEXT PRIMARY KEY, conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
     role TEXT NOT NULL, text TEXT NOT NULL, image TEXT, reply TEXT, created_at INTEGER NOT NULL);
   CREATE INDEX messages_conversation ON messages(conversation_id, created_at);
   CREATE TABLE documents (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, file TEXT, text TEXT NOT NULL, created_at INTEGER NOT NULL);
   CREATE TABLE plans (id TEXT PRIMARY KEY, title TEXT NOT NULL, area TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
   CREATE TABLE plan_items (id TEXT PRIMARY KEY, plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
     text TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL);
   CREATE TABLE check_ins (id TEXT PRIMARY KEY, at INTEGER NOT NULL, question TEXT NOT NULL, notification_id TEXT,
     status TEXT NOT NULL, answer TEXT, created_at INTEGER NOT NULL);
   CREATE TABLE memories (id TEXT PRIMARY KEY, text TEXT NOT NULL, created_at INTEGER NOT NULL);
   CREATE TABLE contacts (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, created_at INTEGER NOT NULL);
   CREATE TABLE activity (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL, created_at INTEGER NOT NULL);
   CREATE TABLE kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);`,
];

export const TABLES = ['conversations', 'documents', 'plans', 'check_ins', 'memories', 'contacts', 'activity', 'kv'] as const;

let database: SQLiteDatabase | null = null;

function db(): SQLiteDatabase {
  if (database) return database;
  const opened = openDatabaseSync('remii.db');
  opened.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const version = opened.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  MIGRATIONS.slice(version).forEach((sql, i) => {
    opened.withTransactionSync(() => {
      opened.execSync(sql);
      opened.execSync(`PRAGMA user_version = ${version + i + 1}`);
    });
  });
  database = opened;
  return opened;
}

let version = 0;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const all = <T>(sql: string, params: SQLiteBindParams = []) => db().getAllSync<T>(sql, params);
export const first = <T>(sql: string, params: SQLiteBindParams = []) => db().getFirstSync<T>(sql, params);

/** Writes, then refreshes every screen that reads with `useLive`. */
export function run(sql: string, params: SQLiteBindParams = []): void {
  db().runSync(sql, params);
  version += 1;
  listeners.forEach((l) => l());
}

/** Several writes that succeed or fail together. */
export const together = (work: () => void) => db().withTransactionSync(work);

/** Reads from the database and reads again after any change. */
export function useLive<T>(read: () => T, deps: readonly unknown[] = []): T {
  'use no memo';
  const current = useSyncExternalStore(subscribe, () => version, () => version);
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo
  return useMemo(read, [current, ...deps]);
}
