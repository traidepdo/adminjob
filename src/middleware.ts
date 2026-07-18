import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from './lib/jwt';

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // 1. Protect all admin pages
  if (path.startsWith('/admin')) {
    const sessionCookie = req.cookies.get('admin_session')?.value;

    if (!sessionCookie) {
      const loginUrl = new URL('/login', req.url);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyJWT(sessionCookie);

    if (!payload || payload.role !== 'ADMIN') {
      const loginUrl = new URL('/login', req.url);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete('admin_session');
      return response;
    }

    return NextResponse.next();
  }

  // 2. Redirect from login back to dashboard if already authenticated as Admin
  if (path === '/login') {
    const sessionCookie = req.cookies.get('admin_session')?.value;

    if (sessionCookie) {
      const payload = await verifyJWT(sessionCookie);
      if (payload && payload.role === 'ADMIN') {
        const dashboardUrl = new URL('/admin/dashboard', req.url);
        return NextResponse.redirect(dashboardUrl);
      }
    }
  }

  return NextResponse.next();
}

// Only match the admin sub-pages and login page
export const config = {
  matcher: ['/admin/:path*', '/login'],
};
