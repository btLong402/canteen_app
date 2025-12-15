/**
 * Order Feature Types - Định nghĩa types riêng cho module Order
 */

import { MealType } from '@/types';

// ==================== ORDER FORM TYPES ====================

/**
 * Dữ liệu form đặt món
 */
export interface OrderFormData {
  guest_name: string;
  guest_dept: string;
}

/**
 * Props cho OrderForm component
 */
export interface OrderFormProps {
  mealType: MealType;
  selection: string;      // Món đã chọn
  fullDetail: string;     // Chi tiết đầy đủ
  onSuccess?: () => void; // Callback khi đặt thành công
  onError?: (error: string) => void;
}

/**
 * Trạng thái submit form
 */
export type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

/**
 * State của form đặt món
 */
export interface OrderFormState {
  formData: OrderFormData;
  submitState: SubmitState;
  errorMessage: string | null;
}

// ==================== VALIDATION TYPES ====================

/**
 * Kết quả validation
 */
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

/**
 * Validation rules cho form
 */
export const ORDER_VALIDATION = {
  guest_name: {
    minLength: 2,
    maxLength: 50,
    required: true,
    errorMessages: {
      required: 'Vui lòng nhập họ tên',
      minLength: 'Họ tên phải có ít nhất 2 ký tự',
      maxLength: 'Họ tên không được quá 50 ký tự',
    },
  },
  guest_dept: {
    minLength: 1,
    maxLength: 50,
    required: true,
    errorMessages: {
      required: 'Vui lòng nhập phòng ban',
      maxLength: 'Phòng ban không được quá 50 ký tự',
    },
  },
} as const;
