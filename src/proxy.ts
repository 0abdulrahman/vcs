import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { CALLBACK_URL_PARAM } from './features/auth/constants/auth.constant';

const authRoutes = ['/login', '/register'];
const publicRoutes = ['/', ...authRoutes];

export default async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = await getToken({ req: request });

  // Classroom RBAC/ABAC demo: public, it uses its own persona switcher instead of a login.
  const isAuthorizationDemo =
    pathname === '/authorization' || pathname.startsWith('/authorization/');

  if (!publicRoutes.includes(pathname) && !isAuthorizationDemo) {
    if (token) return NextResponse.next();

    // Callback URL
    const callbackUrl = new URL('/login', request.nextUrl.origin);

    callbackUrl.searchParams.set(CALLBACK_URL_PARAM, pathname);

    return NextResponse.redirect(callbackUrl);
  }

  if (authRoutes.includes(pathname) && token) {
    return NextResponse.redirect(new URL('/', request.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
