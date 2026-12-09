import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cookies } from 'next/headers';
import { db, tx, hashPassword, verifyPassword, uid, type Role, type User } from './db';

const COOKIE = 'ts_session';
const MAX_AGE = 60 * 60 * 24 * 30;

let cachedSecret: string | null = null;
function secret() {
  if (cachedSecret) return cachedSecret;
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) return (cachedSecret = process.env.SESSION_SECRET);
  // Dev / single-instance fallback: a random secret persisted next to the data file.
  const dir = process.env.DATA_DIR || path.join(process.cwd(), '.data');
  const file = path.join(dir, '.session-secret');
  try {
    cachedSecret = fs.readFileSync(file, 'utf8').trim();
  } catch {
    cachedSecret = crypto.randomBytes(48).toString('hex');
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, cachedSecret, { mode: 0o600 });
    } catch {
      /* read-only FS: secret lives in memory for this process */
    }
  }
  return cachedSecret!;
}

function sign(payload: string) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function encodeSession(userId: string) {
  const payload = Buffer.from(JSON.stringify({ u: userId, e: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token?: string | null): string | null {
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  try {
    const { u, e } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (typeof u !== 'string' || Date.now() > e) return null;
    return u;
  } catch {
    return null;
  }
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const id = decodeSession(jar.get(COOKIE)?.value);
  if (!id) return null;
  return db().users.find((u) => u.id === id) ?? null;
}

export async function startSession(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, encodeSession(userId), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE });
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export function publicUser(u: User | null) {
  if (!u) return null;
  return { id: u.id, name: u.name, email: u.email, phone: u.phone ?? '', city: u.city ?? '', role: u.role, bonus: u.bonus };
}
export type PublicUser = NonNullable<ReturnType<typeof publicUser>>;

export function findByEmail(email: string) {
  const e = email.trim().toLowerCase();
  return db().users.find((u) => u.email.toLowerCase() === e);
}

export function login(email: string, password: string) {
  const u = findByEmail(email);
  if (!u || !verifyPassword(password, u.passwordHash)) return null;
  return u;
}

export function register(input: { email: string; password: string; name: string; phone?: string }) {
  if (findByEmail(input.email)) return null;
  return tx((d) => {
    const u: User = {
      id: uid(),
      email: input.email.trim().toLowerCase(),
      name: input.name.trim(),
      phone: input.phone?.trim(),
      role: 'customer',
      passwordHash: hashPassword(input.password),
      bonus: 0,
      createdAt: new Date().toISOString(),
    };
    d.users.push(u);
    return u;
  });
}

export const staffRoles: Role[] = ['admin', 'content', 'sales'];
export const can = {
  catalog: (r: Role) => r === 'admin' || r === 'content',
  content: (r: Role) => r === 'admin' || r === 'content',
  orders: (r: Role) => r === 'admin' || r === 'sales',
  users: (r: Role) => r === 'admin',
  integrations: (r: Role) => r === 'admin',
  any: (r: Role) => staffRoles.includes(r),
};

export async function requireStaff(check: (r: Role) => boolean = can.any) {
  const u = await currentUser();
  if (!u || !staffRoles.includes(u.role) || !check(u.role)) return null;
  return u;
}
