import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { contentSecurityPolicy } from './lib/security/headers.mjs';

// Both languages are served under their prefix: /en/work and /ar/work.
// Every page lives in app/[lang], so prefixed requests pass straight through.
// Unprefixed URLs (the bare domain, /work, old links) are redirected to a
// language: Arabic by default, English only when the browser asks for English
// before Arabic. Arabic is also the x-default in the hreflang alternates.
export function proxy(request) {
  const { pathname } = request.nextUrl;

  const m = pathname.match(/^\/(en|ar)(?:\/([^/]+))?(?:\/|$)/);
  if (m) {
    if (/^\/(en|ar)\/playbook\//.test(pathname)) {
      const nonce = randomBytes(24).toString('base64');
      const csp = contentSecurityPolicy({ nonce });
      const requestHeaders = new Headers(request.headers);
      // Overwrite any client-supplied nonce or policy.
      requestHeaders.set('x-nonce', nonce);
      requestHeaders.set('Content-Security-Policy', csp);
      const response = NextResponse.next({ request: { headers: requestHeaders } });
      response.headers.set('Content-Security-Policy', csp);
      response.headers.set('Cache-Control', 'private, no-store');
      return response;
    }
    // A first segment no route knows (e.g. /ar/xyz) still renders the branded
    // not-found page, but with a real 404 status instead of a streamed 200.
    if (m[2] && !SECTIONS.has(m[2])) return NextResponse.rewrite(request.nextUrl, { status: 404 });
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = '/' + pickLang(request.headers.get('accept-language')) + (pathname === '/' ? '' : pathname);
  // Temporary (307): the target depends on the visitor, so it must not be cached as permanent.
  const res = NextResponse.redirect(url, 307);
  res.headers.set('Vary', 'Accept-Language');
  return res;
}

// Top-level sections under /en and /ar (the folders in app/[lang]). Keep in sync when adding a page.
const SECTIONS = new Set(['work', 'services', 'approach', 'playbook', 'insights', 'contact', 'privacy']);

/** 'en' when English ranks above Arabic in Accept-Language, otherwise 'ar'. */
export function pickLang(header) {
  if (!header) return 'ar';
  const prefs = header
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { base: tag.split('-')[0], q: q ? parseFloat(q.slice(2)) || 0 : 1, i };
    })
    .filter((p) => p.base === 'en' || p.base === 'ar')
    .sort((a, b) => b.q - a.q || a.i - b.i);
  return prefs[0]?.base === 'en' ? 'en' : 'ar';
}

export const config = {
  // Pages only: skip Next internals, API routes, work media, the dashboard (/admin)
  // and any file with an extension.
  matcher: ['/:lang(en|ar)/:path*', '/((?!_next|api|media|admin|_cdn|mila-knight-images|.*\\..*).*)'],
};
