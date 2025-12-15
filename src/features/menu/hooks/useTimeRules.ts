/**
 * useTimeRules Hook
 * Fetch cấu hình thời gian từ Firestore và xác định bữa ăn hiện tại
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseDb, reconnectFirestore } from '@/lib/firebase';
import { TimeRulesConfig, MealType } from '@/types';
import { getCurrentMealType, getVietnamTime } from '@/lib/utils';

interface UseTimeRulesState {
  timeRules: TimeRulesConfig | null;
  currentMeal: MealType | null;
  loading: boolean;
  error: string | null;
  serverTime: Date;
}

// Default time rules khi chưa có config
const DEFAULT_TIME_RULES: TimeRulesConfig = {
  BREAKFAST: { open_time: '06:00', close_time: '08:30' },
  LUNCH: { open_time: '10:30', close_time: '12:30' },
  DINNER: { open_time: '16:30', close_time: '18:30' },
};

/**
 * Hook để fetch cấu hình thời gian và xác định bữa ăn hiện tại
 */
export function useTimeRules(): UseTimeRulesState & { refetch: () => void } {
  const [state, setState] = useState<UseTimeRulesState>({
    timeRules: null,
    currentMeal: null,
    loading: true,
    error: null,
    serverTime: getVietnamTime(),
  });
  
  const retryCount = useRef(0);
  const maxRetries = 3;

  const fetchTimeRules = useCallback(async () => {
    try {
      const db = getFirebaseDb();
      
      // Check if db is available
      if (!db) {
        console.warn('Firestore not initialized, using defaults');
        const serverTime = getVietnamTime();
        const currentMeal = getCurrentMealType(DEFAULT_TIME_RULES, serverTime);
        setState({
          timeRules: DEFAULT_TIME_RULES,
          currentMeal,
          loading: false,
          error: 'Firestore chưa được khởi tạo',
          serverTime,
        });
        return;
      }

      const docRef = doc(db, 'configs', 'time_rules');
      const docSnap = await getDoc(docRef);

      let timeRules: TimeRulesConfig;
      
      if (docSnap.exists()) {
        timeRules = docSnap.data() as TimeRulesConfig;
      } else {
        // Sử dụng default nếu chưa có config
        console.warn('Time rules not found in Firestore, using defaults');
        timeRules = DEFAULT_TIME_RULES;
      }

      const serverTime = getVietnamTime();
      const currentMeal = getCurrentMealType(timeRules, serverTime);
      
      // Reset retry count on success
      retryCount.current = 0;

      setState({
        timeRules,
        currentMeal,
        loading: false,
        error: null,
        serverTime,
      });
    } catch (error) {
      console.error('Error fetching time rules:', error);
      
      // Check if offline error
      const isOfflineError = error instanceof Error && 
        error.message.includes('offline');
      
      // Retry logic for offline errors
      if (isOfflineError && retryCount.current < maxRetries) {
        retryCount.current++;
        console.log(`Retrying... attempt ${retryCount.current}/${maxRetries}`);
        
        // Try to reconnect
        await reconnectFirestore();
        
        // Wait and retry
        setTimeout(() => {
          fetchTimeRules();
        }, 2000 * retryCount.current);
        return;
      }
      
      // Fallback to defaults on error
      const serverTime = getVietnamTime();
      const currentMeal = getCurrentMealType(DEFAULT_TIME_RULES, serverTime);
      
      setState({
        timeRules: DEFAULT_TIME_RULES,
        currentMeal,
        loading: false,
        error: isOfflineError 
          ? 'Không có kết nối mạng. Đang sử dụng cấu hình mặc định.'
          : (error instanceof Error ? error.message : 'Không thể tải cấu hình'),
        serverTime,
      });
    }
  }, []);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      console.log('Network online, refetching...');
      retryCount.current = 0;
      fetchTimeRules();
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [fetchTimeRules]);

  // Initial fetch - only once
  useEffect(() => {
    fetchTimeRules();
  }, [fetchTimeRules]);

  // Update currentMeal every minute (without refetching from Firestore)
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        if (!prev.timeRules) return prev;
        const serverTime = getVietnamTime();
        const currentMeal = getCurrentMealType(prev.timeRules, serverTime);
        return { ...prev, currentMeal, serverTime };
      });
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return { ...state, refetch: fetchTimeRules };
}

export default useTimeRules;
