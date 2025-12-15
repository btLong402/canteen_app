/**
 * Home Page (Public)
 * Trang chủ: Tự động hiển thị Menu Sáng/Trưa/Tối theo giờ
 */

'use client';

import { useTimeRules } from '@/features/menu/hooks';
import { MenuSelector, KitchenClosed } from '@/features/menu/components';
import { detectCurrentMeal } from '@/features/order/utils/time-validation';

// Component Loading
function PageLoading() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mb-4"></div>
      <p className="text-gray-600 text-lg">Đang tải...</p>
    </div>
  );
}

export default function HomePage() {
  const { timeRules, currentMeal, loading, serverTime } = useTimeRules();

  // Loading state
  if (loading) {
    return <PageLoading />;
  }

  // No current meal - show kitchen closed
  if (!currentMeal || !timeRules) {
    const mealInfo = timeRules ? detectCurrentMeal(timeRules) : null;
    
    return (
      <KitchenClosed 
        timeRules={timeRules}
        nextMeal={mealInfo?.nextMeal}
        nextMealStart={mealInfo?.nextMealStart}
      />
    );
  }

  // Show menu selector based on current meal
  return (
    <MenuSelector 
      mealType={currentMeal} 
      serverTime={serverTime}
    />
  );
}
