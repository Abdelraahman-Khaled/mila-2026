import { NextResponse } from 'next/server';

// English is served at the plain URLs (/work), Arabic under /ar (/ar/work).
// Every page lives in app/[lang], so English requests are rewritten to /en/...
// internally; the URL in the browser stays /work. /en/... is redirected away
// so each English page has a single address.
export function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname === '/ar' || pathname.startsWith('/ar/')) return NextResponse.next();

  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = '/en' + (pathname === '/' ? '' : pathname);
  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: skip Next internals, API routes, proxied media and any file with an extension.
  matcher: ['/((?!_next|api|media|_cdn|mila-knight-images|.*\\..*).*)'],
};
