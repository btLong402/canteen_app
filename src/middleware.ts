/**
 * Next.js Middleware
 * Bảo vệ các route /admin - yêu cầu authentication
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Tên cookie chứa session token
const SESSION_COOKIE_NAME = 'canteen_session';

// Các path cần bảo vệ
const PROTECTED_PATHS = ['/admin'];

// Các path không cần kiểm tra auth
const PUBLIC_PATHS = ['/', '/login'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Kiểm tra xem path có cần bảo vệ không
  const isProtectedPath = PROTECTED_PATHS.some((path) =>
    pathname.startsWith(path)
  );

  if (!isProtectedPath) {
    return NextResponse.next();
  }

  // Lấy session cookie
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);

  // Nếu không có session cookie, redirect về trang login
  if (!sessionCookie || !sessionCookie.value) {
    const loginUrl = new URL('/login', request.url);
    // Lưu URL hiện tại để redirect sau khi login
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Có session cookie, cho phép truy cập
  // Note: Việc verify token sẽ được thực hiện ở API routes
  return NextResponse.next();
}

// Cấu hình các path mà middleware sẽ chạy
export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - api routes (handled separately)
     * - _next (Next.js internals)
     * - static files (images, fonts, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)' ,
  ],
};
