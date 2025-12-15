/**
 * API Route: Order
 * Endpoint: POST /api/order
 * 
 * Xử lý đặt món:
 * 1. Validate thời gian (sử dụng giờ SERVER)
 * 2. Lưu vào Firestore
 * 3. Đồng bộ sang Google Sheets
 */

import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { appendOrderToSheet } from '@/lib/google-sheets';
import { validateOrderTime } from '@/features/order/utils/time-validation';
import { ApiResponse, Order, OrderInput, TimeRulesConfig, MealType } from '@/types';

/**
 * Zod-like manual validation cho OrderInput
 */
function validateOrderInput(body: unknown): { 
  success: boolean; 
  data?: OrderInput; 
  error?: string 
} {
  if (!body || typeof body !== 'object') {
    return { success: false, error: 'Request body is required' };
  }

  const input = body as Record<string, unknown>;

  // Validate guest_name
  if (!input.guest_name || typeof input.guest_name !== 'string' || input.guest_name.trim().length < 2) {
    return { success: false, error: 'Họ tên phải có ít nhất 2 ký tự' };
  }

  // Validate guest_dept
  if (!input.guest_dept || typeof input.guest_dept !== 'string' || input.guest_dept.trim().length === 0) {
    return { success: false, error: 'Vui lòng nhập phòng ban' };
  }

  // Validate meal_type
  const validMealTypes: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER'];
  if (!input.meal_type || !validMealTypes.includes(input.meal_type as MealType)) {
    return { success: false, error: 'Loại bữa ăn không hợp lệ' };
  }

  // Validate selection
  if (!input.selection || typeof input.selection !== 'string' || input.selection.trim().length === 0) {
    return { success: false, error: 'Vui lòng chọn món ăn' };
  }

  // Validate full_detail
  if (!input.full_detail || typeof input.full_detail !== 'string') {
    return { success: false, error: 'Thiếu thông tin chi tiết món ăn' };
  }

  return {
    success: true,
    data: {
      guest_name: (input.guest_name as string).trim(),
      guest_dept: (input.guest_dept as string).trim(),
      meal_type: input.meal_type as MealType,
      selection: (input.selection as string).trim(),
      full_detail: (input.full_detail as string).trim(),
    },
  };
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    // 1. Parse và validate request body
    const body = await request.json();
    const validation = validateOrderInput(body);

    if (!validation.success || !validation.data) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const orderInput = validation.data;

    // 2. Lấy cấu hình thời gian từ Firestore
    const timeRulesDoc = await adminDb.collection('configs').doc('time_rules').get();
    
    if (!timeRulesDoc.exists) {
      return NextResponse.json(
        { success: false, error: 'Cấu hình hệ thống chưa được thiết lập' },
        { status: 500 }
      );
    }

    const timeRules = timeRulesDoc.data() as TimeRulesConfig;

    // 3. Validate thời gian đặt món (QUAN TRỌNG: dùng giờ server)
    const timeValidation = validateOrderTime(timeRules, orderInput.meal_type);

    if (!timeValidation.isValid) {
      return NextResponse.json(
        { success: false, error: timeValidation.message },
        { status: 400 }
      );
    }

    // 4. Tạo document Order mới
    const orderData: Omit<Order, 'id'> = {
      ...orderInput,
      created_at: new Date(),
      status: 'PENDING',
    };

    // 5. Lưu vào Firestore
    const orderRef = await adminDb.collection('orders').add(orderData);
    const orderId = orderRef.id;

    // 6. Đồng bộ sang Google Sheets
    const fullOrder: Order = { ...orderData, id: orderId };
    const sheetSyncSuccess = await appendOrderToSheet(fullOrder);

    // 7. Cập nhật trạng thái đồng bộ
    await orderRef.update({
      status: sheetSyncSuccess ? 'SYNCED' : 'FAILED',
    });

    // 8. Trả về response thành công
    return NextResponse.json({
      success: true,
      data: {
        order_id: orderId,
        message: 'Đặt món thành công!',
      },
    });

  } catch (error) {
    console.error('Order API Error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Đã có lỗi xảy ra. Vui lòng thử lại sau.' 
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/order - Health check
 */
export async function GET(): Promise<NextResponse<ApiResponse>> {
  return NextResponse.json({
    success: true,
    message: 'Order API is running',
  });
}
