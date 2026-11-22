import { NextResponse } from 'next/server';

// Both languages are served under their prefix: /en/work and /ar/work.
// Every page lives in app/[lang], so prefixed requests pass straight through.
// Unprefixed URLs (/work, old links, the bare domain) are redirected to /en/...
// so each English page has a single address.
export function proxy(request) {
  const { pathname } = request.nextUrl;

  if (/^\/(en|ar)(\/|$)/.test(pathname)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = '/en' + (pathname === '/' ? '' : pathname);
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Pages only: skip Next internals, API routes, proxied media and any file with an extension.
  matcher: ['/((?!_next|api|media|_cdn|mila-knight-images|.*\\..*).*)'],
};
