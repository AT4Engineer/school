import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "app.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (db) return db;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  initSchema(db);
  return db;
}

function initSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      ical_feed_url_encrypted TEXT,
      timezone TEXT NOT NULL DEFAULT 'America/New_York',
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_synced_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS canvas_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      ical_uid TEXT NOT NULL,
      title TEXT NOT NULL,
      course_name TEXT,
      due_at TEXT,
      starts_at TEXT,
      html_url TEXT,
      synced_at TEXT NOT NULL DEFAULT (datetime('now')),
      archived_at TEXT,
      UNIQUE (user_id, ical_uid)
    );

    CREATE TABLE IF NOT EXISTS completions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      canvas_item_id TEXT NOT NULL REFERENCES canvas_items(id) ON DELETE CASCADE,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, canvas_item_id)
    );

    CREATE TABLE IF NOT EXISTS manual_tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      course_name TEXT,
      due_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      archived_at TEXT
    );

    CREATE TABLE IF NOT EXISTS manual_completions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      manual_task_id TEXT NOT NULL REFERENCES manual_tasks(id) ON DELETE CASCADE,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, manual_task_id)
    );

    CREATE TABLE IF NOT EXISTS daily_records (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_date TEXT NOT NULL,
      total_items INTEGER NOT NULL DEFAULT 0,
      completed_items INTEGER NOT NULL DEFAULT 0,
      streak_maintained INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, record_date)
    );
  `);
}

export interface LocalUser {
  id: string;
  email: string;
}

export function findOrCreateUser(email: string): LocalUser {
  const database = getDb();
  const existing = database
    .prepare("SELECT id, email FROM users WHERE email = ?")
    .get(email.toLowerCase().trim()) as LocalUser | undefined;

  if (existing) return existing;

  const id = randomUUID();
  database.prepare("INSERT INTO users (id, email) VALUES (?, ?)").run(id, email.toLowerCase().trim());
  database.prepare("INSERT INTO user_settings (user_id) VALUES (?)").run(id);
  return { id, email: email.toLowerCase().trim() };
}

export function getUserById(userId: string): LocalUser | null {
  const database = getDb();
  return (
    (database.prepare("SELECT id, email FROM users WHERE id = ?").get(userId) as LocalUser | undefined) ??
    null
  );
}

export function getLocalDb() {
  return getDb();
}
