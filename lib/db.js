import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export function getDb() {
  if (globalThis.arthyaDatabase) return globalThis.arthyaDatabase;

  const path = resolve(process.env.ARTHYA_DB_PATH || ".arthya/arthya.sqlite");
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);

  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      PRAGMA secure_delete = ON;

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL COLLATE NOCASE UNIQUE,
        password_hash TEXT NOT NULL
      ) STRICT;

      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);

      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('CURRENT', 'SAVINGS')),
        initial_cents INTEGER NOT NULL,
        is_default INTEGER NOT NULL CHECK (is_default IN (0, 1)),
        created_at INTEGER NOT NULL,
        UNIQUE (id, user_id)
      ) STRICT;
      CREATE INDEX IF NOT EXISTS accounts_user ON accounts(user_id);
      CREATE UNIQUE INDEX IF NOT EXISTS accounts_default ON accounts(user_id) WHERE is_default = 1;

      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        account_id TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
        amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
        description TEXT NOT NULL,
        date TEXT NOT NULL,
        category TEXT NOT NULL,
        recurring_interval TEXT CHECK (recurring_interval IN ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY')),
        next_date TEXT,
        last_generated_date TEXT,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (account_id, user_id) REFERENCES accounts(id, user_id) ON DELETE CASCADE
      ) STRICT;
      CREATE INDEX IF NOT EXISTS transactions_user_date ON transactions(user_id, date DESC);
      CREATE INDEX IF NOT EXISTS transactions_account_date ON transactions(account_id, date DESC);
      CREATE INDEX IF NOT EXISTS transactions_due ON transactions(user_id, next_date) WHERE next_date IS NOT NULL;

      CREATE TABLE IF NOT EXISTS budgets (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        amount_cents INTEGER NOT NULL CHECK (amount_cents > 0)
      ) STRICT;
    `);
  } catch (error) {
    db.close();
    throw error;
  }

  globalThis.arthyaDatabase = db;
  return db;
}

export function writeTransaction(callback) {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = callback(db);
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
