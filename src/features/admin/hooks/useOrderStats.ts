/**
 * useOrderStats Hook
 * Fetch thống kê đơn hàng từ Firestore
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  query, 
  where, 
  getDocs,
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';
import { Order, MealType } from '@/types';

interface OrderStats {
  today: {
    total: number;
    breakfast: number;
    lunch: number;
    dinner: number;
  };
  recentOrders: Order[];
  loading: boolean;
  error: string | null;
}

/**
 * Lấy timestamp đầu ngày (00:00:00) theo timezone VN
 */
function getStartOfDayVN(): Date {
  const now = new Date();
  const vnTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
  vnTime.setHours(0, 0, 0, 0);
  return vnTime;
}

export function useOrderStats(): OrderStats {
  const [stats, setStats] = useState<OrderStats>({
    today: { total: 0, breakfast: 0, lunch: 0, dinner: 0 },
    recentOrders: [],
    loading: true,
    error: null,
  });

  const fetchStats = useCallback(async () => {
    try {
      const db = getFirebaseDb();
      if (!db) {
        throw new Error('Firestore chưa được khởi tạo');
      }
      const ordersRef = collection(db, 'orders');
      
      // Lấy đơn hàng hôm nay
      const startOfDay = getStartOfDayVN();
      const todayQuery = query(
        ordersRef,
        where('created_at', '>=', Timestamp.fromDate(startOfDay)),
        orderBy('created_at', 'desc')
      );

      const todaySnapshot = await getDocs(todayQuery);
      
      // Count by meal type
      const mealCounts: Record<MealType, number> = {
        BREAKFAST: 0,
        LUNCH: 0,
        DINNER: 0,
      };

      const recentOrders: Order[] = [];

      todaySnapshot.forEach((doc) => {
        const data = doc.data();
        const mealType = data.meal_type as MealType;
        if (mealCounts[mealType] !== undefined) {
          mealCounts[mealType]++;
        }
        
        // Add to recent orders (max 10)
        if (recentOrders.length < 10) {
          recentOrders.push({
            id: doc.id,
            guest_name: data.guest_name,
            guest_dept: data.guest_dept,
            meal_type: data.meal_type,
            selection: data.selection,
            full_detail: data.full_detail,
            created_at: data.created_at?.toDate() || new Date(),
            status: data.status,
          });
        }
      });

      setStats({
        today: {
          total: todaySnapshot.size,
          breakfast: mealCounts.BREAKFAST,
          lunch: mealCounts.LUNCH,
          dinner: mealCounts.DINNER,
        },
        recentOrders,
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error fetching order stats:', error);
      setStats(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Không thể tải thống kê',
      }));
    }
  }, []);

  useEffect(() => {
    fetchStats();
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  return stats;
}

export default useOrderStats;
