/**
 * MealHeader Component
 * Header hiển thị thông tin bữa ăn hiện tại
 */

'use client';

import { MealType } from '@/types';
import { DAY_NAMES, getDayOfWeek } from '../types';

interface MealHeaderProps {
  mealType: MealType;
  serverTime: Date;
}

const MEAL_INFO: Record<MealType, { name: string; icon: string; color: string }> = {
  BREAKFAST: { 
    name: 'Bữa sáng', 
    icon: '🌅',
    color: 'from-orange-400 to-yellow-400'
  },
  LUNCH: { 
    name: 'Bữa trưa', 
    icon: '☀️',
    color: 'from-yellow-400 to-orange-500'
  },
  DINNER: { 
    name: 'Bữa tối', 
    icon: '🌆',
    color: 'from-purple-400 to-pink-500'
  },
};

export function MealHeader({ mealType, serverTime }: MealHeaderProps) {
  const info = MEAL_INFO[mealType];
  const dayOfWeek = getDayOfWeek(serverTime);
  const dayName = DAY_NAMES[dayOfWeek];

  return (
    <div className={`bg-gradient-to-r ${info.color} rounded-xl p-6 text-white shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">{info.icon}</span>
            <h2 className="text-2xl font-bold">{info.name}</h2>
          </div>
          <p className="text-white/80">
            {dayName}, {serverTime.toLocaleDateString('vi-VN')}
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold font-mono">
            {serverTime.toLocaleTimeString('vi-VN', { 
              hour: '2-digit', 
              minute: '2-digit',
              timeZone: 'Asia/Ho_Chi_Minh'
            })}
          </p>
          <p className="text-white/80 text-sm">Giờ hiện tại</p>
        </div>
      </div>
    </div>
  );
}

export default MealHeader;
