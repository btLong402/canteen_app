/**
 * Menu Service - Admin
 * Các hàm ghi/đọc menu từ Firestore (phía Admin)
 */

import { doc, setDoc, getDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';
import { BreakfastMenu, DailyMenu, DayOfWeek } from '@/types';
import { getMenuDocId } from '@/features/menu/types';

/**
 * Lưu menu bữa sáng
 */
export async function saveBreakfastMenu(
  mains: string[],
  toppings: string[]
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = getFirebaseDb();
    if (!db) {
      throw new Error('Firestore chưa được khởi tạo');
    }
    const menuData: BreakfastMenu = {
      type: 'BREAKFAST',
      mains: mains.filter((m) => m.trim()),
      toppings: toppings.filter((t) => t.trim()),
    };

    await setDoc(doc(db, 'menus', 'BREAKFAST_DEFAULT'), menuData);

    return { success: true };
  } catch (error) {
    console.error('Error saving breakfast menu:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Lưu menu thất bại',
    };
  }
}

/**
 * Lưu menu bữa trưa/tối
 */
export async function saveDailyMenu(
  mealType: 'LUNCH' | 'DINNER',
  dayOfWeek: DayOfWeek,
  options: DailyMenu['options']
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = getFirebaseDb();
    if (!db) {
      throw new Error('Firestore chưa được khởi tạo');
    }
    const docId = getMenuDocId(mealType, dayOfWeek);
    const menuData: DailyMenu = {
      type: mealType,
      day_of_week: dayOfWeek,
      options,
    };

    await setDoc(doc(db, 'menus', docId), menuData);

    return { success: true };
  } catch (error) {
    console.error('Error saving daily menu:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Lưu menu thất bại',
    };
  }
}

/**
 * Lấy menu bữa sáng
 */
export async function getBreakfastMenu(): Promise<BreakfastMenu | null> {
  try {
    const db = getFirebaseDb();
    if (!db) return null;
    const docRef = doc(db, 'menus', 'BREAKFAST_DEFAULT');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as BreakfastMenu;
    }
    return null;
  } catch (error) {
    console.error('Error getting breakfast menu:', error);
    return null;
  }
}

/**
 * Lấy menu bữa trưa/tối theo ngày
 */
export async function getDailyMenu(
  mealType: 'LUNCH' | 'DINNER',
  dayOfWeek: DayOfWeek
): Promise<DailyMenu | null> {
  try {
    const db = getFirebaseDb();
    if (!db) return null;
    const docId = getMenuDocId(mealType, dayOfWeek);
    const docRef = doc(db, 'menus', docId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as DailyMenu;
    }
    return null;
  } catch (error) {
    console.error('Error getting daily menu:', error);
    return null;
  }
}
