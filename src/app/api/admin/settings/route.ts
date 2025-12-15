/**
 * API Route: Admin Settings
 * Endpoint: POST /api/admin/settings
 *
 * Lưu cấu hình time_rules + google sheet url
 * và validate quyền truy cập Google Sheets ngay khi lưu.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, adminDb } from '@/lib/firebase-admin';
import { extractSpreadsheetIdFromInput, validateGoogleSheetAccess } from '@/lib/google-sheets';
import type { ApiResponse, MealType, TimeRulesConfig } from '@/types';

const SESSION_COOKIE_NAME = 'canteen_session';

type SettingsSaveBody = {
  googleSheetUrl: string;
  timeRules: Record<MealType, { openTime: string; closeTime: string }>;
};

function isValidHHmm(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function validateBody(body: unknown): { ok: true; data: SettingsSaveBody } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Body không hợp lệ' };
  const b = body as Partial<SettingsSaveBody>;

  const googleSheetUrl = typeof b.googleSheetUrl === 'string' ? b.googleSheetUrl.trim() : '';
  if (!b.timeRules || typeof b.timeRules !== 'object') return { ok: false, error: 'Thiếu timeRules' };

  const mealTypes: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER'];
  for (const meal of mealTypes) {
    const entry = (b.timeRules as any)[meal];
    if (!entry || typeof entry !== 'object') return { ok: false, error: `Thiếu cấu hình ${meal}` };
    if (!isValidHHmm(entry.openTime) || !isValidHHmm(entry.closeTime)) {
      return { ok: false, error: `Giờ mở/đóng không hợp lệ (${meal})` };
    }
  }

  return { ok: true, data: { googleSheetUrl, timeRules: b.timeRules as any } };
}

async function requireAdminSession(request: NextRequest): Promise<void> {
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) throw new Error('UNAUTHORIZED');
  await getAdminAuth().verifySessionCookie(sessionCookie, true);
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    await requireAdminSession(request);

    const body = await request.json();
    const validated = validateBody(body);
    if (!validated.ok) {
      return NextResponse.json({ success: false, error: validated.error }, { status: 400 });
    }

    const { googleSheetUrl, timeRules } = validated.data;

    // Build time_rules doc
    const timeRulesData: TimeRulesConfig = {
      BREAKFAST: { open_time: timeRules.BREAKFAST.openTime, close_time: timeRules.BREAKFAST.closeTime },
      LUNCH: { open_time: timeRules.LUNCH.openTime, close_time: timeRules.LUNCH.closeTime },
      DINNER: { open_time: timeRules.DINNER.openTime, close_time: timeRules.DINNER.closeTime },
    };

    // If user provided google sheet url/id, validate access immediately.
    let spreadsheetId: string | null = null;
    if (googleSheetUrl) {
      spreadsheetId = extractSpreadsheetIdFromInput(googleSheetUrl);
      if (!spreadsheetId) {
        return NextResponse.json(
          { success: false, error: 'Link Google Sheet không hợp lệ. Vui lòng dán đúng URL Google Sheets.' },
          { status: 400 }
        );
      }

      const access = await validateGoogleSheetAccess(spreadsheetId);
      if (!access.ok) {
        return NextResponse.json(
          { success: false, error: access.error },
          { status: access.status }
        );
      }
    }

    // Save to Firestore (Admin SDK bypasses client security rules)
    await adminDb.collection('configs').doc('time_rules').set(timeRulesData, { merge: false });
    await adminDb.collection('configs').doc('settings').set(
      {
        google_sheet_url: googleSheetUrl,
        google_sheet_id: spreadsheetId,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return NextResponse.json({ success: true, message: 'Lưu cấu hình thành công!' });
  } catch (error) {
    // Verify session cookie failure
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, error: 'Bạn cần đăng nhập' }, { status: 401 });
    }

    console.error('Admin settings save error:', error);
    return NextResponse.json(
      { success: false, error: 'Lưu cấu hình thất bại. Vui lòng thử lại.' },
      { status: 500 }
    );
  }
}
