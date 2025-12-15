/**
 * KitchenClosed Component
 * Hiển thị khi ngoài giờ phục vụ
 */

'use client';

import { TimeRulesConfig, MealType } from '@/types';

interface KitchenClosedProps {
  timeRules: TimeRulesConfig | null;
  nextMeal?: MealType | null;
  nextMealStart?: string | null;
}

// Tên tiếng Việt của bữa ăn
const MEAL_NAMES: Record<MealType, string> = {
  BREAKFAST: 'Bữa sáng',
  LUNCH: 'Bữa trưa', 
  DINNER: 'Bữa tối',
};

const MEAL_ICONS: Record<MealType, string> = {
  BREAKFAST: '🌅',
  LUNCH: '☀️',
  DINNER: '🌆',
};

export function KitchenClosed({ timeRules, nextMeal, nextMealStart }: KitchenClosedProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-7xl mb-6 animate-pulse">🌙</div>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">
        Nhà bếp đang nghỉ
      </h2>
      <p className="text-gray-600 max-w-md mb-6">
        Hiện tại không trong khung giờ đặt món. 
        Vui lòng quay lại vào các khung giờ phục vụ.
      </p>

      {/* Next Meal Info */}
      {nextMeal && nextMealStart && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-6 py-4 mb-6">
          <p className="text-orange-800">
            <span className="text-2xl mr-2">{MEAL_ICONS[nextMeal]}</span>
            <strong>{MEAL_NAMES[nextMeal]}</strong> sẽ mở đặt lúc{' '}
            <strong>{nextMealStart}</strong>
          </p>
        </div>
      )}

      {/* Time Schedule */}
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
        <h3 className="font-semibold text-gray-700 mb-4 text-lg">
          ⏰ Khung giờ phục vụ
        </h3>
        <div className="space-y-3">
          {timeRules && (
            <>
              <TimeSlot
                icon="🌅"
                name="Bữa sáng"
                start={timeRules.BREAKFAST.open_time}
                end={timeRules.BREAKFAST.close_time}
                active={timeRules.BREAKFAST.active !== false}
              />
              <TimeSlot
                icon="☀️"
                name="Bữa trưa"
                start={timeRules.LUNCH.open_time}
                end={timeRules.LUNCH.close_time}
                active={timeRules.LUNCH.active !== false}
              />
              <TimeSlot
                icon="🌆"
                name="Bữa tối"
                start={timeRules.DINNER.open_time}
                end={timeRules.DINNER.close_time}
                active={timeRules.DINNER.active !== false}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface TimeSlotProps {
  icon: string;
  name: string;
  start: string;
  end: string;
  active: boolean;
}

function TimeSlot({ icon, name, start, end, active }: TimeSlotProps) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg ${
      active ? 'bg-gray-50' : 'bg-gray-100 opacity-50'
    }`}>
      <div className="flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        <span className="font-medium text-gray-700">{name}</span>
        {!active && <span className="text-xs text-red-500">(Tạm ngừng)</span>}
      </div>
      <span className="text-gray-600 font-mono text-sm">
        {start} - {end}
      </span>
    </div>
  );
}

export default KitchenClosed;
