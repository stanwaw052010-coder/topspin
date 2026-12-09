import { NextResponse, type NextRequest } from 'next/server';

/**
 * Locale routing: Ukrainian (default) is served without prefix,
 * English lives under /en. Internally everything is rendered from app/[locale].
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // canonicalise /uk/... -> /...
  if (pathname === '/uk' || pathname.startsWith('/uk/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const res = NextResponse.next();
    res.headers.set('x-locale', 'en');
    return res;
  }
  const url = request.nextUrl.clone();
  url.pathname = `/uk${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!api|admin|_next|img|uploads|favicon|icon|apple-icon|robots.txt|sitemap.xml|manifest.webmanifest|opengraph-image|.*\\.[a-z0-9]+$).*)'],
};
