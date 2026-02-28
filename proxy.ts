import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { routes } from './config/routes';

const PUBLIC_PATHS = ['/', '/login', '/register'];
const PUBLIC_PREFIXES = ['/fabric'];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix + '/'));
}

function isAuthOnlyPath(pathname: string): boolean {
  return PUBLIC_PATHS.includes(pathname) && pathname !== '/';
}

function isTokenValid(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp as number | undefined;
    if (!exp) return false;
    return Date.now() < (exp - 30) * 1000;
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('accessToken')?.value;
  const isAuthenticated = !!token && isTokenValid(token);

  // Redirect authenticated users away from auth-only pages (login, register)
  if (isAuthenticated && isAuthOnlyPath(pathname)) {
    return NextResponse.redirect(new URL(routes.feed, request.url));
  }

  // Redirect unauthenticated users to login for protected pages
  if (!isAuthenticated && !isPublicPath(pathname)) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|models|images|.*\\.(?:jpg|jpeg|png|gif|svg|webp|ico)).*)'],
};
