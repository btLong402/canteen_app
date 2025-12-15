/**
 * useMenu Hook
 * Fetch menu data từ Firestore
 */

import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';
import { BreakfastMenu, DailyMenu, MealType } from '@/types';
import { UseMenuState, getMenuDocId, getDayOfWeek } from '../types';

/**
 * Hook để fetch menu từ Firestore
 * @param mealType - Loại bữa ăn
 * @param date - Ngày cần lấy menu (mặc định: hôm nay)
 */
export function useMenu(mealType: MealType | null, date?: Date): UseMenuState {
  const [state, setState] = useState<UseMenuState>({
    menu: null,
    loading: 'idle',
    error: null,
  });

  useEffect(() => {
    if (!mealType) {
      setState({ menu: null, loading: 'idle', error: null });
      return;
    }

    const fetchMenu = async () => {
      setState((prev) => ({ ...prev, loading: 'loading', error: null }));

      try {
        // Xác định document ID
        const dayOfWeek = mealType !== 'BREAKFAST' 
          ? getDayOfWeek(date || new Date()) 
          : undefined;
        const docId = getMenuDocId(mealType, dayOfWeek);

        // Fetch từ Firestore
        const db = getFirebaseDb();
        if (!db) {
          throw new Error('Firestore chưa được khởi tạo');
        }
        const menuDoc = await getDoc(doc(db, 'menus', docId));

        if (!menuDoc.exists()) {
          throw new Error(`Menu không tồn tại: ${docId}`);
        }

        const menuData = menuDoc.data();

        if (mealType === 'BREAKFAST') {
          setState({
            menu: menuData as BreakfastMenu,
            loading: 'success',
            error: null,
          });
        } else {
          setState({
            menu: menuData as DailyMenu,
            loading: 'success',
            error: null,
          });
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        setState({
          menu: null,
          loading: 'error',
          error: error instanceof Error ? error.message : 'Không thể tải menu',
        });
      }
    };

    fetchMenu();
  }, [mealType, date]);

  return state;
}

export default useMenu;
