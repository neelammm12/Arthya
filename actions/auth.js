"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import {
  allowAuthAttempt, clearAuthAttempts, endSession, hashPassword, readCredentials,
  requireUser, startSession, verifyPassword,
} from "@/lib/auth";

const validUsername = /^[a-zA-Z0-9._-]{3,32}$/;
const throttled = { error: "Too many attempts. Try again in a few minutes." };

export async function signIn(_state, formData) {
  const { username, password } = readCredentials(formData);
  const invalid = { error: "The username or password is incorrect." };
  if (!validUsername.test(username)) return invalid;
  if (!allowAuthAttempt(username)) return throttled;

  const user = getDb().prepare("SELECT id, password_hash FROM users WHERE username = ?").get(username);
  if (!(await verifyPassword(password, user?.password_hash))) return invalid;

  clearAuthAttempts(username);
  await startSession(user.id);
  redirect("/dashboard");
}

export async function signUp(_state, formData) {
  const { username, password } = readCredentials(formData);
  if (!validUsername.test(username)) {
    return { error: "Use 3–32 letters, numbers, periods, underscores, or hyphens for your username." };
  }
  if (password.length < 12 || password.length > 128) {
    return { error: "Use a password between 12 and 128 characters." };
  }
  if (!allowAuthAttempt(username)) return throttled;

  const id = randomUUID();
  const hash = await hashPassword(password);
  const result = getDb().prepare(`
    INSERT INTO users (id, username, password_hash) VALUES (?, ?, ?)
    ON CONFLICT(username) DO NOTHING
  `).run(id, username, hash);
  if (!result.changes) return { error: "That username is already taken." };

  clearAuthAttempts(username);
  await startSession(id);
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/sign-in");
}

export async function deleteProfile(_state, formData) {
  const user = await requireUser();
  const { password } = readCredentials(formData);
  if (!allowAuthAttempt(user.username)) return throttled;

  const row = getDb().prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id);
  if (!(await verifyPassword(password, row?.password_hash))) return { error: "The password is incorrect." };

  getDb().prepare("DELETE FROM users WHERE id = ?").run(user.id);
  clearAuthAttempts(user.username);
  await endSession();
  redirect("/");
}
