import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip auth for login page
  if (pathname === '/login') {
    // If already authenticated, redirect to home
    const token = request.cookies.get('session')?.value;
    const session = await decrypt(token);
    if (session?.userId) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  // Check session for all other routes
  const token = request.cookies.get('session')?.value;
  const session = await decrypt(token);

  if (!session?.userId) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
