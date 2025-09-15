export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // base64
  salt: string; // base64
  createdAt: string;
};

export type Session = {
  token: string;
  userId: string;
  createdAt: string;
};

const USERS_KEY = "sch_users";
const SESSION_KEY = "sch_session";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

function encodeBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function decodeUTF8(str: string) {
  return new TextEncoder().encode(str);
}

async function sha256(bytes: Uint8Array) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return new Uint8Array(hash);
}

function randomBytes(len = 16) {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return arr;
}

function readUsers(): User[] { return safeParse(localStorage.getItem(USERS_KEY), [] as User[]); }
function writeUsers(list: User[]) { localStorage.setItem(USERS_KEY, JSON.stringify(list)); }

function writeSession(s: Session | null) {
  if (!s) localStorage.removeItem(SESSION_KEY);
  else localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  notify();
}

export function getSession(): Session | null { return safeParse(localStorage.getItem(SESSION_KEY), null as any); }
export function getCurrentUser(): User | null {
  const s = getSession();
  if (!s) return null;
  return readUsers().find(u => u.id === s.userId) || null;
}

export async function hashPassword(password: string, saltB64: string): Promise<string> {
  const salt = Uint8Array.from(atob(saltB64), c => c.charCodeAt(0));
  const combined = new Uint8Array(salt.length + decodeUTF8(password).length);
  combined.set(salt, 0);
  combined.set(decodeUTF8(password), salt.length);
  const digest = await sha256(combined);
  return encodeBase64(digest);
}

export async function register(name: string, email: string, password: string): Promise<User> {
  email = email.trim().toLowerCase();
  if (!name || !email || !password) throw new Error("Missing fields");
  const users = readUsers();
  if (users.some(u => u.email === email)) throw new Error("Email already registered");
  const salt = encodeBase64(randomBytes(16));
  const passwordHash = await hashPassword(password, salt);
  const user: User = { id: crypto.randomUUID(), name, email, passwordHash, salt, createdAt: new Date().toISOString() };
  users.push(user);
  writeUsers(users);
  return user;
}

export async function login(email: string, password: string): Promise<Session> {
  email = email.trim().toLowerCase();
  const users = readUsers();
  const user = users.find(u => u.email === email);
  if (!user) throw new Error("Invalid credentials");
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) throw new Error("Invalid credentials");
  const tokenPayload = { sub: user.id, iat: Date.now() };
  const token = btoa(JSON.stringify(tokenPayload));
  const session: Session = { token, userId: user.id, createdAt: new Date().toISOString() };
  writeSession(session);
  return session;
}

export function logout() { writeSession(null); }

const listeners = new Set<() => void>();
function notify() { listeners.forEach(l => l()); }

export function subscribeAuth(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

import { useSyncExternalStore } from "react";
export function useAuth() {
  const session = useSyncExternalStore(subscribeAuth, () => getSession(), () => null);
  const user = session ? getCurrentUser() : null;
  return { session, user, login, register, logout };
}
