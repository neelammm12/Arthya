import { randomUUID } from "node:crypto";
import { defaultCategories } from "../data/categories.js";
import { getDb, writeTransaction } from "./db.js";

const intervals = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"];

export class LedgerError extends Error {}

export function mutationResult(callback) {
  try {
    return { success: true, data: callback() };
  } catch (error) {
    if (error instanceof LedgerError) return { success: false, error: error.message };
    throw error;
  }
}

function amountInCents(value, message, allowNegative = false) {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new LedgerError(message);
  }

  const amount = String(value).trim();
  if (!/^-?(?:\d{1,9}(?:\.\d{0,2})?|\.\d{1,2})$/.test(amount)) {
    throw new LedgerError(message);
  }

  const [whole, fraction = ""] = amount.replace(/^-/, "").split(".");
  const cents = (Number(whole) * 100 + Number(fraction.padEnd(2, "0"))) *
    (amount.startsWith("-") ? -1 : 1);
  if (!allowNegative && cents <= 0) throw new LedgerError(message);
  return cents;
}

export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function asDate(key) {
  return new Date(`${key}T12:00:00.000Z`);
}

function followingDate(key, interval, anchor) {
  const date = asDate(key);
  if (interval === "DAILY" || interval === "WEEKLY") {
    date.setUTCDate(date.getUTCDate() + (interval === "DAILY" ? 1 : 7));
  } else {
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + (interval === "MONTHLY" ? 1 : 12));
    const monthEnd = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
    date.setUTCDate(Math.min(Number(anchor.slice(-2)), monthEnd.getUTCDate()));
  }
  return date.toISOString().slice(0, 10);
}

function serializeAccount(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    balance: row.balance_cents / 100,
    isDefault: Boolean(row.is_default),
    createdAt: new Date(row.created_at),
    _count: { transactions: row.transaction_count },
  };
}

function serializeTransaction(row) {
  return {
    id: row.id,
    accountId: row.account_id,
    type: row.type,
    amount: row.amount_cents / 100,
    description: row.description,
    date: asDate(row.date),
    dateKey: row.date,
    category: row.category,
    isRecurring: Boolean(row.recurring_interval),
    recurringInterval: row.recurring_interval,
    nextRecurringDate: row.next_date ? asDate(row.next_date) : null,
    nextRecurringDateKey: row.next_date,
    status: "COMPLETED",
    createdAt: new Date(row.created_at),
  };
}

const accountSelect = `
  SELECT accounts.*,
    initial_cents + COALESCE(SUM(CASE WHEN transactions.type = 'INCOME'
      THEN amount_cents ELSE -amount_cents END), 0) AS balance_cents,
    COUNT(transactions.id) AS transaction_count
  FROM accounts LEFT JOIN transactions ON transactions.account_id = accounts.id
`;

function readAccount(db, userId, accountId) {
  const row = db.prepare(`${accountSelect} WHERE accounts.user_id = ? AND accounts.id = ?
    GROUP BY accounts.id`).get(userId, accountId);
  return row ? serializeAccount(row) : null;
}

export function listAccounts(userId) {
  processDueTransactions(userId);
  return getDb().prepare(`${accountSelect} WHERE accounts.user_id = ? GROUP BY accounts.id
    ORDER BY accounts.created_at DESC, accounts.id`).all(userId).map(serializeAccount);
}

export function accountWithTransactions(userId, id) {
  if (typeof id !== "string") return null;
  processDueTransactions(userId);
  const db = getDb();
  const account = readAccount(db, userId, id);
  if (!account) return null;

  const transactions = db.prepare(`
    SELECT * FROM transactions WHERE user_id = ? AND account_id = ?
    ORDER BY date DESC, created_at DESC, id
  `).all(userId, id);
  return { ...account, transactions: transactions.map(serializeTransaction) };
}

export function addAccount(userId, input) {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  if (!name || name.length > 80) throw new LedgerError("Enter an account name up to 80 characters.");
  if (!["CURRENT", "SAVINGS"].includes(input.type)) throw new LedgerError("Choose an account type.");

  const cents = amountInCents(input.balance, "Enter an opening balance with up to two decimal places.", true);
  const id = randomUUID();
  return writeTransaction((db) => {
    const existing = db.prepare("SELECT 1 FROM accounts WHERE user_id = ? LIMIT 1").get(userId);
    const isDefault = !existing || input.isDefault === true;
    if (isDefault) db.prepare("UPDATE accounts SET is_default = 0 WHERE user_id = ? AND is_default = 1").run(userId);
    db.prepare(`
      INSERT INTO accounts (id, user_id, name, type, initial_cents, is_default, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, name, input.type, cents, Number(isDefault), Date.now());
    return readAccount(db, userId, id);
  });
}

function requireAccount(db, userId, id) {
  if (typeof id !== "string" || !db.prepare("SELECT 1 FROM accounts WHERE id = ? AND user_id = ?").get(id, userId)) {
    throw new LedgerError("Account unavailable.");
  }
}

export function setDefaultAccount(userId, id) {
  return writeTransaction((db) => {
    requireAccount(db, userId, id);
    db.prepare("UPDATE accounts SET is_default = 0 WHERE user_id = ? AND is_default = 1").run(userId);
    db.prepare("UPDATE accounts SET is_default = 1 WHERE user_id = ? AND id = ?").run(userId, id);
    return readAccount(db, userId, id);
  });
}

export function listTransactions(userId) {
  processDueTransactions(userId);
  return getDb().prepare(`
    SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC, id
  `).all(userId).map(serializeTransaction);
}

export function readTransaction(userId, id) {
  if (typeof id !== "string") return null;
  processDueTransactions(userId);
  const row = getDb().prepare("SELECT * FROM transactions WHERE user_id = ? AND id = ?").get(userId, id);
  return row ? serializeTransaction(row) : null;
}

function validatedTransaction(input, today) {
  const { type, accountId, category } = input ?? {};
  if (!["INCOME", "EXPENSE"].includes(type)) throw new LedgerError("Choose income or expense.");
  if (!defaultCategories.some((item) => item.id === category && item.type === type)) {
    throw new LedgerError("Choose a category for this transaction type.");
  }

  const date = input.date instanceof Date ? dateKey(input.date) : input.date;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date < "1900-01-01" || date > today || Number.isNaN(asDate(date).getTime()) ||
      asDate(date).toISOString().slice(0, 10) !== date) {
    throw new LedgerError("Enter a valid date through today.");
  }

  const amount = amountInCents(input.amount, "Enter a positive amount with up to two decimal places.");
  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 500) throw new LedgerError("Use up to 500 characters for the description.");

  const interval = input.isRecurring === true ? input.recurringInterval : null;
  if (input.isRecurring === true && !intervals.includes(interval)) {
    throw new LedgerError("Choose a recurring interval.");
  }

  return { accountId, type, amount, description, date, category, interval };
}

const insertTransaction = `
  INSERT INTO transactions (
    id, user_id, account_id, type, amount_cents, description, date, category,
    recurring_interval, next_date, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export function saveTransaction(userId, input, id) {
  const today = dateKey();
  const data = validatedTransaction(input, today);
  processDueTransactions(userId, today);

  return writeTransaction((db) => {
    requireAccount(db, userId, data.accountId);
    const now = Date.now();
    if (id === undefined) {
      id = randomUUID();
      const nextDate = data.interval ? followingDate(data.date, data.interval, data.date) : null;
      db.prepare(insertTransaction).run(
        id, userId, data.accountId, data.type, data.amount, data.description, data.date,
        data.category, data.interval, nextDate, now
      );
    } else {
      if (typeof id !== "string") throw new LedgerError("Transaction unavailable.");
      const original = db.prepare("SELECT * FROM transactions WHERE user_id = ? AND id = ?").get(userId, id);
      if (!original) throw new LedgerError("Transaction unavailable.");

      let nextDate = original.next_date;
      if (data.date !== original.date || data.interval !== original.recurring_interval) {
        const lastGenerated = original.last_generated_date;
        const skipThrough = lastGenerated && lastGenerated > today ? lastGenerated : today;
        nextDate = data.interval ? followingDate(data.date, data.interval, data.date) : null;
        while (nextDate && nextDate <= skipThrough) {
          nextDate = followingDate(nextDate, data.interval, data.date);
        }
      }

      db.prepare(`
        UPDATE transactions SET account_id = ?, type = ?, amount_cents = ?, description = ?,
          date = ?, category = ?, recurring_interval = ?, next_date = ?
        WHERE user_id = ? AND id = ?
      `).run(data.accountId, data.type, data.amount, data.description, data.date,
        data.category, data.interval, nextDate, userId, id);
    }
    return serializeTransaction(db.prepare("SELECT * FROM transactions WHERE id = ?").get(id));
  });
}

export function removeTransactions(userId, ids) {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    throw new LedgerError("Choose valid transactions.");
  }

  writeTransaction((db) => {
    const remove = db.prepare("DELETE FROM transactions WHERE user_id = ? AND id = ?");
    for (const id of new Set(ids)) remove.run(userId, id);
  });
}

function processDueTransactions(userId, today = dateKey()) {
  const due = "FROM transactions WHERE user_id = ? AND next_date <= ?";
  if (!getDb().prepare(`SELECT 1 ${due} LIMIT 1`).get(userId, today)) return;

  writeTransaction((db) => {
    const add = db.prepare(insertTransaction);
    const advance = db.prepare("UPDATE transactions SET next_date = ?, last_generated_date = ? WHERE id = ?");
    for (const schedule of db.prepare(`SELECT * ${due}`).all(userId, today)) {
      let last = schedule.last_generated_date;
      let next = schedule.next_date;
      while (next <= today) {
        add.run(randomUUID(), userId, schedule.account_id, schedule.type, schedule.amount_cents,
          schedule.description, next, schedule.category, null, null, Date.now());
        last = next;
        next = followingDate(next, schedule.recurring_interval, schedule.date);
      }
      advance.run(next, last, schedule.id);
    }
  });
}

export function readBudget(userId) {
  processDueTransactions(userId);
  const db = getDb();
  const budget = db.prepare("SELECT amount_cents FROM budgets WHERE user_id = ?").get(userId);
  const monthStart = `${dateKey().slice(0, 7)}-01`;
  const nextMonth = followingDate(monthStart, "MONTHLY", monthStart);
  const { cents } = db.prepare(`
    SELECT COALESCE(SUM(amount_cents), 0) AS cents FROM transactions
    WHERE user_id = ? AND type = 'EXPENSE' AND date >= ? AND date < ?
  `).get(userId, monthStart, nextMonth);
  return { budget: budget ? { amount: budget.amount_cents / 100 } : null, currentExpenses: cents / 100 };
}

export function setBudget(userId, amount) {
  const cents = amountInCents(amount, "Enter a positive budget with up to two decimal places.");
  getDb().prepare(`
    INSERT INTO budgets (user_id, amount_cents) VALUES (?, ?)
    ON CONFLICT (user_id) DO UPDATE SET amount_cents = excluded.amount_cents
  `).run(userId, cents);
  return { amount: cents / 100 };
}
