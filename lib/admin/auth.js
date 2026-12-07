import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { privateJson, rejectCrossSite } from '@/lib/security/requests.mjs';
import { verifyPassword } from './password.mjs';

// Single admin account from the environment:
//   ADMIN_USER, ADMIN_PASSWORD_HASH (npm run admin:hash), SESSION_SECRET (long random string).
// The session is a signed cookie: "<base64url payload>.<hmac>". The password hash is part
// of the signing key, so changing the password logs every session out.

export const COOKIE = 'mk_admin';
const MAX_AGE = 7 * 24 * 3600; // seconds

const configured = () => Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD_HASH && process.env.SESSION_SECRET);
const key = () => `${process.env.SESSION_SECRET}|${process.env.ADMIN_PASSWORD_HASH}`;
const sign = (data) => createHmac('sha256', key()).update(data).digest('base64url');

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkLogin(user, password) {
  if (!configured()) return false;
  // Always run the (slow) hash check so a wrong username takes as long as a wrong password.
  const passOk = verifyPassword(password, process.env.ADMIN_PASSWORD_HASH);
  return safeEqual(user, process.env.ADMIN_USER) && passOk;
}

export function createSession() {
  const payload = Buffer.from(JSON.stringify({ u: process.env.ADMIN_USER, exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function readSession(token) {
  if (!configured() || !token) return null;
  const [payload, sig] = String(token).split('.');
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.u !== process.env.ADMIN_USER || !(data.exp > Date.now())) return null;
    return data;
  } catch {
    return null;
  }
}

export const cookieOptions = () => ({
  httpOnly: true,
  // HTTPS in production (Apache terminates TLS); ADMIN_INSECURE_COOKIE=1 for plain-http testing.
  secure: process.env.NODE_ENV === 'production' && process.env.ADMIN_INSECURE_COOKIE !== '1',
  sameSite: 'strict',
  path: '/',
  maxAge: MAX_AGE,
});

/** Pages: redirect to the login screen unless signed in. */
export async function requireAdminPage() {
  const store = await cookies();
  if (!readSession(store.get(COOKIE)?.value)) redirect('/admin/login');
}

/**
 * Route handlers: returns an error Response when the request may not proceed,
 * or null when it's a signed-in, same-site request.
 */
export function guard(request) {
  if (rejectCrossSite(request)) return privateJson({ error: 'Forbidden' }, 403);
  if (!readSession(request.cookies.get(COOKIE)?.value)) return privateJson({ error: 'Unauthorized' }, 401);
  return null;
}
