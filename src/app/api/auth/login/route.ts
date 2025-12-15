/**
 * API Route: Auth
 * Endpoint: POST /api/auth/login, POST /api/auth/logout
 * 
 * Xử lý đăng nhập/đăng xuất Admin
 */

import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';
import { ApiResponse } from '@/types';

// Cookie configuration
const SESSION_COOKIE_NAME = 'canteen_session';
const SESSION_EXPIRES_IN = 60 * 60 * 24 * 5 * 1000; // 5 days in milliseconds

/**
 * POST /api/auth/login
 * Body: { idToken: string }
 * 
 * Nhận Firebase ID token từ client, verify và tạo session cookie
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const { idToken } = await request.json();

    if (!idToken) {
      return NextResponse.json(
        { success: false, error: 'ID Token is required' },
        { status: 400 }
      );
    }

    // Verify ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    
    // Tạo session cookie
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRES_IN,
    });

    // Tạo response với cookie
    const response = NextResponse.json({
      success: true,
      data: {
        uid: decodedToken.uid,
        email: decodedToken.email,
      },
      message: 'Đăng nhập thành công',
    });

    // Set HttpOnly cookie
    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_EXPIRES_IN / 1000, // Convert to seconds
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'Đăng nhập thất bại. Vui lòng thử lại.' },
      { status: 401 }
    );
  }
}
