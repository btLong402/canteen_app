/**
 * BreakfastSelector Component
 * Ma trận 3x3 để chọn món chính + topping
 */

'use client';

import { useState } from 'react';
import { BreakfastMenu } from '@/types';
import { BreakfastSelection } from '../types';
import { cn } from '@/lib/utils';

interface BreakfastSelectorProps {
  menu: BreakfastMenu;
  onSelectionChange: (selection: BreakfastSelection | null) => void;
}

export function BreakfastSelector({ menu, onSelectionChange }: BreakfastSelectorProps) {
  const [selectedMain, setSelectedMain] = useState<string | null>(null);
  const [selectedTopping, setSelectedTopping] = useState<string | null>(null);

  const handleMainSelect = (main: string) => {
    setSelectedMain(main);
    if (selectedTopping) {
      onSelectionChange({ main, topping: selectedTopping });
    } else {
      onSelectionChange(null);
    }
  };

  const handleToppingSelect = (topping: string) => {
    setSelectedTopping(topping);
    if (selectedMain) {
      onSelectionChange({ main: selectedMain, topping });
    } else {
      onSelectionChange(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Dishes */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          🍜 Chọn món chính
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {menu.mains.map((main) => (
            <button
              key={main}
              onClick={() => handleMainSelect(main)}
              className={cn(
                'p-4 rounded-lg border-2 text-center font-medium transition-all',
                selectedMain === main
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-gray-200 bg-white hover:border-orange-300 text-gray-700'
              )}
            >
              {main}
            </button>
          ))}
        </div>
      </div>

      {/* Toppings */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          🥩 Chọn topping
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {menu.toppings.map((topping) => (
            <button
              key={topping}
              onClick={() => handleToppingSelect(topping)}
              className={cn(
                'p-4 rounded-lg border-2 text-center font-medium transition-all',
                selectedTopping === topping
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-gray-200 bg-white hover:border-orange-300 text-gray-700'
              )}
            >
              {topping}
            </button>
          ))}
        </div>
      </div>

      {/* Selection Summary */}
      {selectedMain && selectedTopping && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800">
            <strong>Đã chọn:</strong> {selectedMain} {selectedTopping}
          </p>
        </div>
      )}
    </div>
  );
}

export default BreakfastSelector;
