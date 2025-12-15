/**
 * SetMenuCard Component
 * Card hiển thị option menu trưa/tối (2 cards: Option 1 & Option 2)
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MenuOption } from '@/types';
import { cn } from '@/lib/utils';

interface SetMenuCardProps {
  options: MenuOption[];
  onSelectionChange: (option: MenuOption | null) => void;
}

export function SetMenuCard({ options, onSelectionChange }: SetMenuCardProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const handleSelect = (option: MenuOption) => {
    if (selectedId === option.id) {
      // Deselect
      setSelectedId(null);
      onSelectionChange(null);
    } else {
      setSelectedId(option.id);
      onSelectionChange(option);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => handleSelect(option)}
          className={cn(
            'relative overflow-hidden rounded-xl border-2 transition-all text-left',
            selectedId === option.id
              ? 'border-orange-500 ring-2 ring-orange-200'
              : 'border-gray-200 hover:border-orange-300',
            selectedId !== null && selectedId !== option.id && 'opacity-50'
          )}
        >
          {/* Image */}
          <div className="relative h-48 bg-gray-100">
            {option.image_url ? (
              <Image
                src={option.image_url}
                alt={option.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5-7l-3 3.72L9 13l-3 4h12l-4-5z" />
                </svg>
              </div>
            )}

            {/* Selected Badge */}
            {selectedId === option.id && (
              <div className="absolute top-2 right-2 bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                ✓ Đã chọn
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4 bg-white">
            <h3 className="text-lg font-bold text-gray-800 mb-1">
              {option.name}
            </h3>
            <p className="text-gray-600 text-sm">
              {option.description}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}

export default SetMenuCard;
