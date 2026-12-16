import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/lib/db";

const deriveKey = promisify(scrypt);
const sessionCookie = "arthya-session";
const sessionAge = 60 * 60 * 24 * 14;
const windowMs = 15 * 60 * 1000;
const attempts = new Map();
let windowStart = 0;
let totalAttempts = 0;

function tokenHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function readCredentials(formData) {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  return { username, password };
}

export function allowAuthAttempt(username) {
  const now = Date.now();
  if (now - windowStart >= windowMs) {
    attempts.clear();
    totalAttempts = 0;
    windowStart = now;
  }

  const key = username.toLowerCase();
  const count = attempts.get(key) ?? 0;
  if (count >= 10 || totalAttempts >= 120) return false;
  attempts.set(key, count + 1);
  totalAttempts += 1;
  return true;
}

export function clearAuthAttempts(username) {
  attempts.delete(username.toLowerCase());
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await deriveKey(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  if (password.length < 12 || password.length > 128) return false;
  const [salt, expected] = (storedHash ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const hash = await deriveKey(password, salt, 64);
  return timingSafeEqual(hash, Buffer.from(expected, "hex")) && Boolean(storedHash);
}

export const getUser = cache(async () => {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return getDb().prepare(`
    SELECT users.id, users.username FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(tokenHash(token), Date.now()) ?? null;
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function startSession(userId) {
  const cookieStore = await cookies();
  const previous = cookieStore.get(sessionCookie)?.value;
  const secure = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim() === "https";
  const token = randomBytes(32).toString("hex");
  const now = Date.now();
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE expires_at <= ? OR token_hash = ?").run(now, tokenHash(previous ?? ""));
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(tokenHash(token), userId, now + sessionAge * 1000);
  cookieStore.set(sessionCookie, token, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: sessionAge,
  });
}

export async function endSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;
  if (token) getDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash(token));
  cookieStore.delete(sessionCookie);
}
