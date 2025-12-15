/**
 * Menu Feature Types - Định nghĩa types riêng cho module Menu
 */

import { BreakfastMenu, DailyMenu, MealType, DayOfWeek } from '@/types';

// ==================== MENU STATE TYPES ====================

/**
 * Trạng thái loading của menu
 */
export type MenuLoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * State của hook useMenu
 */
export interface UseMenuState {
  menu: BreakfastMenu | DailyMenu | null;
  loading: MenuLoadingState;
  error: string | null;
}

// ==================== MENU SELECTION TYPES ====================

/**
 * Lựa chọn bữa sáng của khách
 */
export interface BreakfastSelection {
  main: string;    // Món chính đã chọn (VD: "Phở")
  topping: string; // Topping đã chọn (VD: "Gà")
}

/**
 * Lựa chọn bữa trưa/tối của khách
 */
export interface SetMenuSelection {
  optionId: number;      // ID của option đã chọn
  optionName: string;    // Tên món (VD: "Gà rang gừng")
  description: string;   // Mô tả đầy đủ
}

/**
 * Props chung cho các component Menu
 */
export interface MenuComponentProps {
  mealType: MealType;
  dayOfWeek?: DayOfWeek;
}

// ==================== MENU DOCUMENT ID HELPERS ====================

/**
 * Tạo Document ID cho menu theo quy tắc
 * VD: getMenuDocId('LUNCH', 2) -> 'LUNCH_2'
 */
export function getMenuDocId(mealType: MealType, dayOfWeek?: DayOfWeek): string {
  if (mealType === 'BREAKFAST') {
    return 'BREAKFAST_DEFAULT';
  }
  if (!dayOfWeek) {
    throw new Error(`Day of week is required for ${mealType} menu`);
  }
  return `${mealType}_${dayOfWeek}`;
}

/**
 * Lấy ngày trong tuần từ Date object
 * Chủ Nhật = 8, Thứ 2 = 2, ..., Thứ 7 = 7
 */
export function getDayOfWeek(date: Date): DayOfWeek {
  const day = date.getDay();
  // getDay() trả về 0 = Chủ Nhật, 1 = Thứ 2, ..., 6 = Thứ 7
  // Chuyển sang: 8 = Chủ Nhật, 2 = Thứ 2, ..., 7 = Thứ 7
  return (day === 0 ? 8 : day + 1) as DayOfWeek;
}

/**
 * Tên tiếng Việt của ngày trong tuần
 */
export const DAY_NAMES: Record<DayOfWeek, string> = {
  2: 'Thứ Hai',
  3: 'Thứ Ba',
  4: 'Thứ Tư',
  5: 'Thứ Năm',
  6: 'Thứ Sáu',
  7: 'Thứ Bảy',
  8: 'Chủ Nhật',
};
