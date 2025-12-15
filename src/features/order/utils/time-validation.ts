/**
 * Time Validation Utilities
 * Logic kiểm tra giờ đặt món - quan trọng cho việc validate phía server
 */

import { MealType, TimeRulesConfig, TimeRule } from '@/types';
import { getVietnamTime, isWithinTimeRange } from '@/lib/utils';

/**
 * Kết quả validate thời gian
 */
export interface TimeValidationResult {
  isValid: boolean;
  mealType: MealType | null;
  message: string;
  serverTime: Date;
}

/**
 * Validate thời gian đặt món (Chạy phía Server)
 * QUAN TRỌNG: Luôn sử dụng giờ server, KHÔNG tin giờ client
 * 
 * @param timeRules - Cấu hình thời gian từ Firestore
 * @param requestedMealType - Loại bữa mà client yêu cầu
 * @returns Kết quả validation
 */
export function validateOrderTime(
  timeRules: TimeRulesConfig,
  requestedMealType: MealType
): TimeValidationResult {
  const serverTime = getVietnamTime();
  const rule = timeRules[requestedMealType];

  // Kiểm tra bữa có được kích hoạt không
  if (rule.active === false) {
    return {
      isValid: false,
      mealType: requestedMealType,
      message: `${getMealTypeName(requestedMealType)} hiện đang tạm ngừng phục vụ.`,
      serverTime,
    };
  }

  // Kiểm tra có đúng khung giờ không
  const withinTimeRange = isWithinTimeRange(rule.open_time, rule.close_time, serverTime);

  if (!withinTimeRange) {
    return {
      isValid: false,
      mealType: requestedMealType,
      message: `${getMealTypeName(requestedMealType)} chỉ đặt từ ${rule.open_time} đến ${rule.close_time}. Vui lòng quay lại sau.`,
      serverTime,
    };
  }

  return {
    isValid: true,
    mealType: requestedMealType,
    message: 'OK',
    serverTime,
  };
}

/**
 * Xác định bữa ăn hiện tại dựa trên giờ server
 * Dùng để hiển thị UI phù hợp phía client
 */
export function detectCurrentMeal(
  timeRules: TimeRulesConfig
): {
  currentMeal: MealType | null;
  nextMeal: MealType | null;
  nextMealStart: string | null;
} {
  const now = getVietnamTime();
  const mealTypes: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER'];

  // Tìm bữa hiện tại
  for (const mealType of mealTypes) {
    const rule = timeRules[mealType];
    if (rule.active !== false && isWithinTimeRange(rule.open_time, rule.close_time, now)) {
      return {
        currentMeal: mealType,
        nextMeal: null,
        nextMealStart: null,
      };
    }
  }

  // Không có bữa nào đang mở, tìm bữa tiếp theo
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  for (const mealType of mealTypes) {
    const rule = timeRules[mealType];
    if (rule.active === false) continue;

    const [startHour, startMin] = rule.open_time.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;

    if (startMinutes > currentMinutes) {
      return {
        currentMeal: null,
        nextMeal: mealType,
        nextMealStart: rule.open_time,
      };
    }
  }

  // Đã qua tất cả các bữa trong ngày, bữa tiếp theo là sáng mai
  const breakfastRule = timeRules.BREAKFAST;
  if (breakfastRule.active !== false) {
    return {
      currentMeal: null,
      nextMeal: 'BREAKFAST',
      nextMealStart: breakfastRule.open_time,
    };
  }

  return {
    currentMeal: null,
    nextMeal: null,
    nextMealStart: null,
  };
}

/**
 * Lấy tên tiếng Việt của loại bữa ăn
 */
function getMealTypeName(mealType: MealType): string {
  const names: Record<MealType, string> = {
    BREAKFAST: 'Bữa sáng',
    LUNCH: 'Bữa trưa',
    DINNER: 'Bữa tối',
  };
  return names[mealType];
}

/**
 * Format thời gian còn lại đến bữa tiếp theo
 */
export function formatTimeUntilNextMeal(nextMealStart: string): string {
  const now = getVietnamTime();
  const [nextHour, nextMin] = nextMealStart.split(':').map(Number);
  
  let diffMinutes = (nextHour * 60 + nextMin) - (now.getHours() * 60 + now.getMinutes());
  
  // Nếu âm, nghĩa là bữa tiếp theo là ngày mai
  if (diffMinutes < 0) {
    diffMinutes += 24 * 60;
  }

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours > 0) {
    return `${hours} giờ ${minutes} phút`;
  }
  return `${minutes} phút`;
}
