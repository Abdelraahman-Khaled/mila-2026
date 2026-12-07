import { NextResponse } from 'next/server';
import { checkLogin, COOKIE, cookieOptions, createSession } from '@/lib/admin/auth';
import { boundedJson, createRateLimiter, privateJson, rejectCrossSite } from '@/lib/security/requests.mjs';

export const runtime = 'nodejs';

const limit = createRateLimiter();
const WINDOW = 15 * 60 * 1000;

// POST /api/admin/login { user, password } -> sets the session cookie.
// 5 attempts per 15 minutes per client, 30 in total, so the password can't be guessed.
export async function POST(request) {
  if (rejectCrossSite(request)) return privateJson({ error: 'Forbidden' }, 403);
  // Apache appends the real client address last; earlier entries can be forged by the client.
  const ip = (request.headers.get('x-forwarded-for') || '').split(',').at(-1).trim() || 'unknown';
  for (const [key, max] of [[`ip:${ip}`, 5], ['all', 30]]) {
    const r = limit(key, max, WINDOW);
    if (!r.allowed) {
      return privateJson({ error: `Too many attempts. Try again in ${Math.ceil(r.retryAfter / 60)} min.` }, 429, {
        'Retry-After': String(r.retryAfter),
      });
    }
  }
  let body;
  try {
    body = await boundedJson(request, 4096);
  } catch {
    return privateJson({ error: 'Bad request' }, 400);
  }
  if (!checkLogin(String(body.user || ''), String(body.password || ''))) {
    return privateJson({ error: 'Wrong username or password' }, 401);
  }
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  res.cookies.set(COOKIE, createSession(), cookieOptions());
  return res;
}
