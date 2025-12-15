/**
 * API Route: Logout
 * Endpoint: POST /api/auth/logout
 * 
 * Xóa session cookie để đăng xuất
 */

import { NextResponse } from 'next/server';
import { ApiResponse } from '@/types';

const SESSION_COOKIE_NAME = 'canteen_session';

export async function POST(): Promise<NextResponse<ApiResponse>> {
  const response = NextResponse.json({
    success: true,
    message: 'Đăng xuất thành công',
  });

  // Xóa session cookie
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0, // Expire immediately
    path: '/',
  });

  return response;
}
