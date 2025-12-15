/**
 * Utility Functions
 * Các hàm tiện ích dùng chung trong toàn bộ ứng dụng
 */

import { MealType, TimeRulesConfig } from '@/types';

// ==================== DATE & TIME UTILITIES ====================

/**
 * Lấy thời gian hiện tại theo timezone Việt Nam
 */
export function getVietnamTime(): Date {
  return new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' })
  );
}

/**
 * Parse time string "HH:mm" thành số phút từ đầu ngày
 * VD: "09:30" -> 570 (9*60 + 30)
 */
export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Lấy số phút từ đầu ngày của một Date object
 */
export function getMinutesFromMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Kiểm tra xem thời gian hiện tại có nằm trong khoảng quy định không
 * @param start - Thời gian bắt đầu (VD: "09:00")
 * @param end - Thời gian kết thúc (VD: "12:00")
 * @param currentDate - Thời gian cần kiểm tra (mặc định: giờ VN hiện tại)
 */
export function isWithinTimeRange(
  start: string,
  end: string,
  currentDate?: Date
): boolean {
  const now = currentDate || getVietnamTime();
  const currentMinutes = getMinutesFromMidnight(now);
  const startMinutes = parseTimeToMinutes(start);
  const endMinutes = parseTimeToMinutes(end);

  return currentMinutes >= startMinutes && currentMinutes < endMinutes;
}

/**
 * Xác định loại bữa ăn hiện tại dựa trên thời gian
 * @param timeRules - Cấu hình thời gian các bữa
 * @param currentDate - Thời gian cần kiểm tra
 * @returns MealType hoặc null nếu ngoài giờ
 */
export function getCurrentMealType(
  timeRules: TimeRulesConfig,
  currentDate?: Date
): MealType | null {
  const now = currentDate || getVietnamTime();

  if (
    isWithinTimeRange(timeRules.BREAKFAST.open_time, timeRules.BREAKFAST.close_time, now)
  ) {
    return 'BREAKFAST';
  }

  if (
    isWithinTimeRange(timeRules.LUNCH.open_time, timeRules.LUNCH.close_time, now)
  ) {
    return 'LUNCH';
  }

  if (
    isWithinTimeRange(timeRules.DINNER.open_time, timeRules.DINNER.close_time, now)
  ) {
    return 'DINNER';
  }

  return null;
}

// ==================== FORMAT UTILITIES ====================

/**
 * Format số tiền theo định dạng Việt Nam
 * VD: 150000 -> "150.000 ₫"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

/**
 * Format ngày theo định dạng Việt Nam
 * VD: Date -> "15/12/2024"
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Format giờ theo định dạng Việt Nam
 * VD: Date -> "09:30"
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ==================== STRING UTILITIES ====================

/**
 * Chuẩn hóa string: Trim và loại bỏ khoảng trắng thừa
 */
export function normalizeString(str: string): string {
  return str.trim().replace(/\s+/g, ' ');
}

/**
 * Tạo slug từ string
 * VD: "Gà rang gừng" -> "ga-rang-gung"
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Loại bỏ dấu tiếng Việt
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ==================== VALIDATION UTILITIES ====================

/**
 * Kiểm tra email hợp lệ
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Kiểm tra string có rỗng không
 */
export function isEmpty(str: string | null | undefined): boolean {
  return !str || str.trim().length === 0;
}

// ==================== CLASS NAME UTILITIES ====================

/**
 * Merge class names (tương tự clsx/classnames)
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
