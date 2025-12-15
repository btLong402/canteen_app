/**
 * Global Types - Định nghĩa các type dùng chung trong toàn bộ ứng dụng
 */

// ==================== ENUM TYPES ====================

/**
 * Loại bữa ăn trong ngày
 */
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER';

/**
 * Vai trò người dùng trong hệ thống
 */
export type UserRole = 'ADMIN' | 'GUEST';

/**
 * Trạng thái đồng bộ đơn hàng với Google Sheet
 */
export type OrderSyncStatus = 'PENDING' | 'SYNCED' | 'FAILED';

/**
 * Ngày trong tuần (2 = Thứ Hai, 3 = Thứ Ba, ... 8 = Chủ Nhật)
 */
export type DayOfWeek = 2 | 3 | 4 | 5 | 6 | 7 | 8;

// ==================== TIME CONFIG TYPES ====================

/**
 * Quy tắc thời gian cho một bữa ăn
 */
export interface TimeRule {
  open_time: string;  // Format: "HH:mm" (VD: "06:00")
  close_time: string; // Format: "HH:mm" (VD: "08:30")
  active?: boolean;   // Optional: Có kích hoạt không
}

/**
 * Cấu hình thời gian cho tất cả các bữa
 * Document ID: configs/time_rules
 */
export interface TimeRulesConfig {
  BREAKFAST: TimeRule;
  LUNCH: TimeRule;
  DINNER: TimeRule;
}

// ==================== MENU TYPES ====================

/**
 * Một lựa chọn món ăn trong menu Set (Trưa/Tối)
 */
export interface MenuOption {
  id: number;
  name: string;        // Tên món chính (VD: "Gà rang gừng")
  description: string; // Món phụ kèm theo (VD: "Nem rán, Rau xào")
  image_url: string;   // URL ảnh từ Firebase Storage
}

/**
 * Menu bữa sáng (Cố định, không đổi theo ngày)
 * Document ID: menus/BREAKFAST_DEFAULT
 */
export interface BreakfastMenu {
  type: 'BREAKFAST';
  mains: string[];    // Danh sách món chính (VD: ["Cháo", "Bún", "Phở"])
  toppings: string[]; // Danh sách topping (VD: ["Bò", "Lợn", "Gà"])
}

/**
 * Menu bữa trưa hoặc tối (Thay đổi theo ngày trong tuần)
 * Document ID: menus/LUNCH_2, menus/DINNER_3, ...
 */
export interface DailyMenu {
  type: 'LUNCH' | 'DINNER';
  day_of_week: DayOfWeek;
  options: MenuOption[];
}

/**
 * Union type cho tất cả loại menu
 */
export type Menu = BreakfastMenu | DailyMenu;

// ==================== ORDER TYPES ====================

/**
 * Dữ liệu đơn hàng gửi từ client
 */
export interface OrderInput {
  guest_name: string;
  guest_dept: string;
  meal_type: MealType;
  selection: string;      // Tên món đã chọn
  full_detail: string;    // Chi tiết đầy đủ để xuất Excel
}

/**
 * Đơn hàng đã lưu trong Firestore
 * Collection: orders
 */
export interface Order extends OrderInput {
  id: string;
  created_at: Date;
  status: OrderSyncStatus;
}

// ==================== API RESPONSE TYPES ====================

/**
 * Response chuẩn từ API
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Response khi đặt món thành công
 */
export interface OrderResponse {
  order_id: string;
  message: string;
}

// ==================== AUTH TYPES ====================

/**
 * Thông tin Admin đã đăng nhập
 */
export interface AdminUser {
  uid: string;
  email: string;
  role: UserRole;
}

/**
 * Payload đăng nhập
 */
export interface LoginCredentials {
  email: string;
  password: string;
}
