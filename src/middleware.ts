import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const roleCookie = request.cookies.get('ebook_session_role')?.value;

  // Protect Admin routes
  if (pathname.startsWith('/admin')) {
    if (roleCookie !== 'admin') {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      loginUrl.searchParams.set('error', 'unauthorized_admin');
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect User Account routes
  if (pathname.startsWith('/tai-khoan') || pathname.startsWith('/theo-doi')) {
    if (!roleCookie) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/tai-khoan/:path*', '/theo-doi/:path*'],
};
