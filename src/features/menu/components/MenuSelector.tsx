/**
 * MenuSelector Component
 * Component chính để chọn món - tự động hiển thị UI phù hợp theo bữa ăn
 */

'use client';

import { useState, useCallback } from 'react';
import { MealType, BreakfastMenu, DailyMenu, MenuOption } from '@/types';
import { BreakfastSelection } from '../types';
import { useMenu } from '../hooks/useMenu';
import { BreakfastSelector } from './BreakfastSelector';
import { SetMenuCard } from './SetMenuCard';
import { MealHeader } from './MealHeader';
import { OrderForm } from '@/features/order/components';

interface MenuSelectorProps {
  mealType: MealType;
  serverTime: Date;
}

type SelectionState = 
  | { type: 'none' }
  | { type: 'breakfast'; data: BreakfastSelection }
  | { type: 'set'; data: MenuOption };

export function MenuSelector({ mealType, serverTime }: MenuSelectorProps) {
  const { menu, loading, error } = useMenu(mealType);
  const [selection, setSelection] = useState<SelectionState>({ type: 'none' });
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Handle breakfast selection
  const handleBreakfastSelect = useCallback((data: BreakfastSelection | null) => {
    if (data) {
      setSelection({ type: 'breakfast', data });
    } else {
      setSelection({ type: 'none' });
    }
  }, []);

  // Handle set menu selection (lunch/dinner)
  const handleSetMenuSelect = useCallback((option: MenuOption | null) => {
    if (option) {
      setSelection({ type: 'set', data: option });
    } else {
      setSelection({ type: 'none' });
    }
  }, []);

  // Get selection details for order
  const getSelectionDetails = (): { selection: string; fullDetail: string } | null => {
    if (selection.type === 'none') return null;
    
    if (selection.type === 'breakfast') {
      const { main, topping } = selection.data;
      return {
        selection: `${main} ${topping}`,
        fullDetail: `${main} ${topping}`,
      };
    }
    
    if (selection.type === 'set') {
      return {
        selection: selection.data.name,
        fullDetail: `${selection.data.name} (${selection.data.description})`,
      };
    }
    
    return null;
  };

  // Handle order success
  const handleOrderSuccess = () => {
    setOrderSuccess(true);
    setShowOrderForm(false);
    setSelection({ type: 'none' });
  };

  // Reset to order again
  const handleOrderAgain = () => {
    setOrderSuccess(false);
    setSelection({ type: 'none' });
  };

  // Loading state
  if (loading === 'loading') {
    return (
      <div className="space-y-6">
        <MealHeader mealType={mealType} serverTime={serverTime} />
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex flex-col items-center justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-4"></div>
            <p className="text-gray-600">Đang tải thực đơn...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !menu) {
    return (
      <div className="space-y-6">
        <MealHeader mealType={mealType} serverTime={serverTime} />
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center py-8">
            <div className="text-5xl mb-4">😔</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Không thể tải thực đơn
            </h3>
            <p className="text-gray-600">
              {error || 'Vui lòng thử lại sau hoặc liên hệ quản trị viên.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  if (orderSuccess) {
    return (
      <div className="space-y-6">
        <MealHeader mealType={mealType} serverTime={serverTime} />
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="text-7xl mb-6">🎉</div>
          <h3 className="text-2xl font-bold text-green-600 mb-3">
            Đặt món thành công!
          </h3>
          <p className="text-gray-600 mb-6">
            Cảm ơn bạn đã đặt suất ăn. Đơn hàng của bạn đã được ghi nhận.
          </p>
          <button
            onClick={handleOrderAgain}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
          >
            Đặt thêm suất khác
          </button>
        </div>
      </div>
    );
  }

  const selectionDetails = getSelectionDetails();

  return (
    <div className="space-y-6">
      <MealHeader mealType={mealType} serverTime={serverTime} />

      {/* Menu Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">
          {mealType === 'BREAKFAST' ? '🍜 Chọn món ăn sáng' : '🍽️ Chọn suất ăn'}
        </h3>

        {mealType === 'BREAKFAST' && menu.type === 'BREAKFAST' ? (
          <BreakfastSelector
            menu={menu as BreakfastMenu}
            onSelectionChange={handleBreakfastSelect}
          />
        ) : (
          <SetMenuCard
            options={(menu as DailyMenu).options}
            onSelectionChange={handleSetMenuSelect}
          />
        )}
      </div>

      {/* Order Form - Show when selection is made */}
      {selectionDetails && !showOrderForm && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Đã chọn:</p>
              <p className="text-lg font-semibold text-gray-800">
                {selectionDetails.fullDetail}
              </p>
            </div>
            <button
              onClick={() => setShowOrderForm(true)}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
            >
              Tiếp tục đặt món →
            </button>
          </div>
        </div>
      )}

      {/* Order Form */}
      {showOrderForm && selectionDetails && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">
              📝 Thông tin đặt món
            </h3>
            <button
              onClick={() => setShowOrderForm(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ← Quay lại
            </button>
          </div>
          <OrderForm
            mealType={mealType}
            selection={selectionDetails.selection}
            fullDetail={selectionDetails.fullDetail}
            onSuccess={handleOrderSuccess}
          />
        </div>
      )}
    </div>
  );
}

export default MenuSelector;
