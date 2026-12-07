import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// scrypt:<N>:<salt b64>:<hash b64> (no "$", so it's safe in .env files read by docker compose). Used by lib/admin/auth.js and scripts/admin-hash.mjs.
const N = 16384;
const KEYLEN = 64;

export function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(String(password), salt, KEYLEN, { N });
  return `scrypt:${N}:${salt.toString('base64')}:${hash.toString('base64')}`;
}

export function verifyPassword(password, stored) {
  const [kind, n, salt, hash] = String(stored || '').split(':');
  if (kind !== 'scrypt' || !n || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  if (!expected.length) return false;
  try {
    const actual = scryptSync(String(password), Buffer.from(salt, 'base64'), expected.length, { N: Number(n) });
    return timingSafeEqual(actual, expected);
  } catch {
    return false; // malformed hash (e.g. a bad N)
  }
}
