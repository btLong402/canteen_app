/**
 * Google Sheets Service
 * Sử dụng cho việc ghi đơn hàng vào Google Sheets
 * CHÚ Ý: Chỉ import file này trong API routes (server-side only)
 */

import { google, sheets_v4 } from 'googleapis';
import { Order } from '@/types';
import { adminDb } from '@/lib/firebase-admin';

// Khởi tạo Google Sheets API client
function getGoogleSheetsClient(): sheets_v4.Sheets {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: privateKey,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}

// Sheet ID fallback từ environment (backward compatible)
const FALLBACK_SHEET_ID = process.env.GOOGLE_SHEET_ID;
const SHEET_NAME = 'Orders';

type SheetSettingsCache = {
  fetchedAt: number;
  spreadsheetId: string | null;
  sheetUrl: string | null;
};

let _settingsCache: SheetSettingsCache = {
  fetchedAt: 0,
  spreadsheetId: null,
  sheetUrl: null,
};

const SETTINGS_CACHE_TTL_MS = 60_000;

export function extractSpreadsheetIdFromInput(input: string): string | null {
  const value = (input || '').trim();
  if (!value) return null;

  // URL format: https://docs.google.com/spreadsheets/d/<ID>/edit...
  const match = value.match(/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match?.[1]) return match[1];

  // Raw ID (best-effort)
  if (/^[a-zA-Z0-9-_]{20,}$/.test(value)) return value;
  return null;
}

async function getConfiguredSpreadsheetId(): Promise<string | null> {
  const now = Date.now();
  if (now - _settingsCache.fetchedAt < SETTINGS_CACHE_TTL_MS) {
    return _settingsCache.spreadsheetId ?? FALLBACK_SHEET_ID ?? null;
  }

  try {
    const snap = await adminDb.collection('configs').doc('settings').get();
    const data = snap.exists ? (snap.data() as any) : null;

    const googleSheetUrl = typeof data?.google_sheet_url === 'string' ? data.google_sheet_url : null;
    const googleSheetId = typeof data?.google_sheet_id === 'string' ? data.google_sheet_id : null;

    const spreadsheetId = googleSheetId || (googleSheetUrl ? extractSpreadsheetIdFromInput(googleSheetUrl) : null);

    _settingsCache = {
      fetchedAt: now,
      spreadsheetId: spreadsheetId ?? null,
      sheetUrl: googleSheetUrl,
    };

    return spreadsheetId ?? FALLBACK_SHEET_ID ?? null;
  } catch (error) {
    // If adminDb isn't configured or read fails, fall back to env.
    console.error('Error loading Google Sheet settings from Firestore:', error);
    _settingsCache = { fetchedAt: now, spreadsheetId: null, sheetUrl: null };
    return FALLBACK_SHEET_ID ?? null;
  }
}

/**
 * Đảm bảo sheet "Orders" tồn tại, nếu chưa có thì tạo mới
 */
async function ensureOrdersSheetExists(sheets: sheets_v4.Sheets): Promise<void> {
  const spreadsheetId = await getConfiguredSpreadsheetId();
  if (!spreadsheetId) return;

  try {
    // Lấy danh sách sheets
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId,
    });

    const sheetExists = spreadsheet.data.sheets?.some(
      (sheet) => sheet.properties?.title === SHEET_NAME
    );

    if (!sheetExists) {
      // Tạo sheet mới tên "Orders"
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: SHEET_NAME,
                },
              },
            },
          ],
        },
      });

      // Thêm header row
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${SHEET_NAME}!A1:G1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [['Ngày', 'Giờ', 'Loại bữa', 'Họ tên', 'Phòng ban', 'Món đã chọn', 'Chi tiết']],
        },
      });

      console.log('Created "Orders" sheet with headers');
    }
  } catch (error) {
    console.error('Error ensuring Orders sheet exists:', error);
  }
}

/**
 * Ghi một đơn hàng vào Google Sheets
 * @param order - Đơn hàng cần ghi
 * @returns true nếu thành công, false nếu thất bại
 */
export async function appendOrderToSheet(order: Order): Promise<boolean> {
  try {
    const spreadsheetId = await getConfiguredSpreadsheetId();
    if (!spreadsheetId) {
      console.error('Google Sheets is not configured (missing google_sheet_url/google_sheet_id)');
      return false;
    }

    const sheets = getGoogleSheetsClient();
    
    // Đảm bảo sheet "Orders" tồn tại
    await ensureOrdersSheetExists(sheets);
    
    // Format ngày giờ theo timezone Việt Nam
    const createdAt = order.created_at instanceof Date 
      ? order.created_at 
      : new Date(order.created_at);
    
    const formattedDate = createdAt.toLocaleDateString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
    });
    
    const formattedTime = createdAt.toLocaleTimeString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
    });

    // Dữ liệu để ghi vào sheet
    // Columns: Ngày | Giờ | Loại bữa | Họ tên | Phòng ban | Món đã chọn | Chi tiết
    const values = [[
      formattedDate,
      formattedTime,
      getMealTypeName(order.meal_type),
      order.guest_name,
      order.guest_dept,
      order.selection,
      order.full_detail,
    ]];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${SHEET_NAME}!A:G`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values },
    });

    return true;
  } catch (error) {
    console.error('Error appending order to Google Sheets:', error);
    return false;
  }
}

/**
 * Lấy tên tiếng Việt của loại bữa ăn
 */
function getMealTypeName(mealType: string): string {
  const names: Record<string, string> = {
    BREAKFAST: 'Bữa sáng',
    LUNCH: 'Bữa trưa',
    DINNER: 'Bữa tối',
  };
  return names[mealType] || mealType;
}

/**
 * Kiểm tra kết nối Google Sheets
 * Sử dụng để test configuration
 */
export async function testGoogleSheetsConnection(): Promise<{
  success: boolean;
  sheetTitle?: string;
  error?: string;
}> {
  try {
    const spreadsheetId = await getConfiguredSpreadsheetId();
    if (!spreadsheetId) {
      return { success: false, error: 'Google Sheets is not configured' };
    }

    const sheets = getGoogleSheetsClient();
    
    const response = await sheets.spreadsheets.get({
      spreadsheetId,
      fields: 'properties.title',
    });

    return {
      success: true,
      sheetTitle: response.data.properties?.title || 'Unknown',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Lấy URL của Google Sheet
 */
export function getGoogleSheetUrl(): string {
  // Best-effort: prefer cached URL, else construct from env fallback.
  if (_settingsCache.sheetUrl) return _settingsCache.sheetUrl;
  if (!FALLBACK_SHEET_ID) return '';
  return `https://docs.google.com/spreadsheets/d/${FALLBACK_SHEET_ID}`;
}

export async function validateGoogleSheetAccess(
  spreadsheetId: string
): Promise<{ ok: true; title: string } | { ok: false; status: number; error: string }> {
  try {
    const sheets = getGoogleSheetsClient();
    const response = await sheets.spreadsheets.get({
      spreadsheetId,
      fields: 'properties.title',
    });

    return { ok: true, title: response.data.properties?.title || 'Google Sheet' };
  } catch (error: any) {
    const status = typeof error?.code === 'number' ? error.code : 500;
    const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';

    if (status === 403 || status === 404) {
      const msg = serviceEmail
        ? `Không truy cập được Google Sheet. Hãy chia sẻ (Editor) cho service account: ${serviceEmail} rồi lưu lại.`
        : 'Không truy cập được Google Sheet. Vui lòng kiểm tra quyền truy cập hoặc link.';
      return { ok: false, status: 403, error: msg };
    }

    return {
      ok: false,
      status: 500,
      error: error instanceof Error ? error.message : 'Không thể kết nối Google Sheets',
    };
  }
}
