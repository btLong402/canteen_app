/**
 * OrderForm Component
 * Form điền thông tin khách (Tên, Phòng ban) và submit đơn hàng
 */

'use client';

import { useState, FormEvent } from 'react';
import { MealType } from '@/types';
import { OrderFormData, SubmitState, ORDER_VALIDATION } from '../types';

interface OrderFormProps {
  mealType: MealType;
  selection: string;
  fullDetail: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export function OrderForm({ 
  mealType, 
  selection, 
  fullDetail, 
  onSuccess, 
  onError 
}: OrderFormProps) {
  const [formData, setFormData] = useState<OrderFormData>({
    guest_name: '',
    guest_dept: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate guest_name
    const name = formData.guest_name.trim();
    if (!name) {
      newErrors.guest_name = ORDER_VALIDATION.guest_name.errorMessages.required;
    } else if (name.length < ORDER_VALIDATION.guest_name.minLength) {
      newErrors.guest_name = ORDER_VALIDATION.guest_name.errorMessages.minLength;
    } else if (name.length > ORDER_VALIDATION.guest_name.maxLength) {
      newErrors.guest_name = ORDER_VALIDATION.guest_name.errorMessages.maxLength;
    }

    // Validate guest_dept
    const dept = formData.guest_dept.trim();
    if (!dept) {
      newErrors.guest_dept = ORDER_VALIDATION.guest_dept.errorMessages.required;
    } else if (dept.length > ORDER_VALIDATION.guest_dept.maxLength) {
      newErrors.guest_dept = ORDER_VALIDATION.guest_dept.errorMessages.maxLength;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitState('submitting');
    setErrors({});

    try {
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: formData.guest_name.trim(),
          guest_dept: formData.guest_dept.trim(),
          meal_type: mealType,
          selection,
          full_detail: fullDetail,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Đặt món thất bại');
      }

      setSubmitState('success');
      onSuccess?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Đã có lỗi xảy ra';
      setSubmitState('error');
      onError?.(message);
      setErrors({ submit: message });
    }
  };

  // Success state
  if (submitState === 'success') {
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-2xl font-bold text-green-600 mb-2">
          Đặt món thành công!
        </h3>
        <p className="text-gray-600 mb-4">
          Cảm ơn bạn đã đặt suất ăn. Đơn hàng của bạn đã được ghi nhận.
        </p>
        <div className="bg-gray-50 rounded-lg p-4 inline-block text-left">
          <p><strong>Họ tên:</strong> {formData.guest_name}</p>
          <p><strong>Phòng ban:</strong> {formData.guest_dept}</p>
          <p><strong>Món đã chọn:</strong> {fullDetail}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Guest Name */}
      <div>
        <label htmlFor="guest_name" className="block text-sm font-medium text-gray-700 mb-1">
          Họ và tên <span className="text-red-500">*</span>
        </label>
        <input
          id="guest_name"
          type="text"
          value={formData.guest_name}
          onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
          placeholder="Nguyễn Văn A"
          disabled={submitState === 'submitting'}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100 ${
            errors.guest_name ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.guest_name && (
          <p className="mt-1 text-sm text-red-500">{errors.guest_name}</p>
        )}
      </div>

      {/* Guest Department */}
      <div>
        <label htmlFor="guest_dept" className="block text-sm font-medium text-gray-700 mb-1">
          Phòng ban <span className="text-red-500">*</span>
        </label>
        <input
          id="guest_dept"
          type="text"
          value={formData.guest_dept}
          onChange={(e) => setFormData({ ...formData, guest_dept: e.target.value })}
          placeholder="Kế toán"
          disabled={submitState === 'submitting'}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100 ${
            errors.guest_dept ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.guest_dept && (
          <p className="mt-1 text-sm text-red-500">{errors.guest_dept}</p>
        )}
      </div>

      {/* Selection Summary */}
      <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
        <p className="text-orange-800">
          <strong>Món đã chọn:</strong> {fullDetail}
        </p>
      </div>

      {/* Submit Error */}
      {errors.submit && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
          {errors.submit}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitState === 'submitting'}
        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors disabled:bg-orange-300 disabled:cursor-not-allowed"
      >
        {submitState === 'submitting' ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Đang gửi...
          </span>
        ) : (
          '🍜 Đặt món'
        )}
      </button>
    </form>
  );
}

export default OrderForm;
