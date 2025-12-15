/**
 * Admin Feature Types - Định nghĩa types riêng cho module Admin
 */

import { DayOfWeek, MealType, MenuOption } from '@/types';

// ==================== MENU MANAGEMENT TYPES ====================

/**
 * Form data cho việc cập nhật menu bữa sáng
 */
export interface BreakfastMenuFormData {
  mains: string[];
  toppings: string[];
}

/**
 * Form data cho việc cập nhật menu trưa/tối
 */
export interface DailyMenuFormData {
  day_of_week: DayOfWeek;
  meal_type: 'LUNCH' | 'DINNER';
  options: MenuOption[];
}

/**
 * Props cho ImageUploader component
 */
export interface ImageUploaderProps {
  currentImageUrl?: string;
  onUploadComplete: (url: string) => void;
  onUploadError?: (error: string) => void;
  folder?: string; // Thư mục trong Firebase Storage (VD: "menu-images")
}

/**
 * Trạng thái upload ảnh
 */
export interface UploadState {
  isUploading: boolean;
  progress: number; // 0-100
  error: string | null;
  downloadUrl: string | null;
}

// ==================== TIME SETTINGS TYPES ====================

/**
 * Form data cho việc cập nhật cấu hình thời gian
 */
export interface TimeSettingsFormData {
  BREAKFAST: {
    start: string;
    end: string;
    active: boolean;
  };
  LUNCH: {
    start: string;
    end: string;
    active: boolean;
  };
  DINNER: {
    start: string;
    end: string;
    active: boolean;
  };
}

// ==================== DASHBOARD TYPES ====================

/**
 * Thống kê đơn hàng
 */
export interface OrderStats {
  today: {
    breakfast: number;
    lunch: number;
    dinner: number;
    total: number;
  };
  week: number;
  month: number;
}

/**
 * Thông tin link Google Sheet
 */
export interface SheetInfo {
  sheetId: string;
  sheetUrl: string;
  lastSyncAt: Date | null;
}

// ==================== ADMIN NAVIGATION TYPES ====================

/**
 * Menu item trong sidebar admin
 */
export interface AdminMenuItem {
  id: string;
  label: string;
  href: string;
  icon: string; // Icon name hoặc component
}

/**
 * Danh sách menu admin
 */
export const ADMIN_MENU_ITEMS: AdminMenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/admin/dashboard',
    icon: 'home',
  },
  {
    id: 'menu',
    label: 'Quản lý Menu',
    href: '/admin/menu',
    icon: 'utensils',
  },
  {
    id: 'settings',
    label: 'Cài đặt',
    href: '/admin/settings',
    icon: 'settings',
  },
];
