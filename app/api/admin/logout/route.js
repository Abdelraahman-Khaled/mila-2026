import { NextResponse } from 'next/server';
import { COOKIE, cookieOptions } from '@/lib/admin/auth';
import { privateJson, rejectCrossSite } from '@/lib/security/requests.mjs';

export const runtime = 'nodejs';

// POST /api/admin/logout -> clears the session cookie.
export async function POST(request) {
  if (rejectCrossSite(request)) return privateJson({ error: 'Forbidden' }, 403);
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  res.cookies.set(COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  return res;
}
