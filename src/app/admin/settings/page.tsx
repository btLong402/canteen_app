/**
 * Admin Settings Page
 * Cấu hình thời gian hoạt động
 */

'use client';

import { useState, useEffect } from 'react';
import { getFirebaseDb, getFirebaseAuth } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { TimeRulesConfig, MealType } from '@/types';

interface MealTimeConfig {
  openTime: string;
  closeTime: string;
}

const DEFAULT_CONFIG: Record<MealType, MealTimeConfig> = {
  BREAKFAST: { openTime: '06:00', closeTime: '08:30' },
  LUNCH: { openTime: '10:30', closeTime: '12:30' },
  DINNER: { openTime: '16:30', closeTime: '18:30' },
};

const MEAL_LABELS: Record<MealType, { label: string; emoji: string }> = {
  BREAKFAST: { label: 'Bữa sáng', emoji: '🌅' },
  LUNCH: { label: 'Bữa trưa', emoji: '☀️' },
  DINNER: { label: 'Bữa tối', emoji: '🌆' },
};

export default function SettingsPage() {
  const [config, setConfig] = useState<Record<MealType, MealTimeConfig>>(DEFAULT_CONFIG);
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check auth state
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      if (!user) {
        setMessage({ type: 'error', text: 'Bạn cần đăng nhập để lưu cấu hình' });
      }
    });

    return () => unsubscribe();
  }, []);

  // Load existing config
  useEffect(() => {
    async function loadConfig() {
      try {
        const db = getFirebaseDb();
        if (!db) {
          setLoading(false);
          return;
        }

        const docRef = doc(db, 'configs', 'time_rules');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as TimeRulesConfig;
          setConfig({
            BREAKFAST: { 
              openTime: data.BREAKFAST.open_time, 
              closeTime: data.BREAKFAST.close_time 
            },
            LUNCH: { 
              openTime: data.LUNCH.open_time, 
              closeTime: data.LUNCH.close_time 
            },
            DINNER: { 
              openTime: data.DINNER.open_time, 
              closeTime: data.DINNER.close_time 
            },
          });
        }

        // Load Google Sheet URL
        const settingsRef = doc(db, 'configs', 'settings');
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
          setGoogleSheetUrl(settingsSnap.data().google_sheet_url || '');
        }
      } catch (error) {
        console.error('Error loading config:', error);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  const updateMealTime = (meal: MealType, field: 'openTime' | 'closeTime', value: string) => {
    setConfig(prev => ({
      ...prev,
      [meal]: { ...prev[meal], [field]: value },
    }));
  };

  const handleSave = async () => {
    // Check auth first
    if (!isAuthenticated) {
      setMessage({ type: 'error', text: 'Bạn cần đăng nhập để lưu cấu hình' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleSheetUrl,
          timeRules: {
            BREAKFAST: config.BREAKFAST,
            LUNCH: config.LUNCH,
            DINNER: config.DINNER,
          },
        }),
      });

      const result = (await response.json()) as { success: boolean; error?: string; message?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Lưu cấu hình thất bại');
      }

      setMessage({ type: 'success', text: result.message || 'Lưu cấu hình thành công!' });
    } catch (error) {
      console.error('Error saving config:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setMessage({ type: 'error', text: `Lưu cấu hình thất bại: ${errorMessage}` });
    } finally {
      setSaving(false);
    }
  };

  const resetToDefault = () => {
    setConfig(DEFAULT_CONFIG);
    setMessage({ type: 'success', text: 'Đã khôi phục về cài đặt mặc định' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Cài đặt hệ thống</h1>
        <p className="text-gray-600">Cấu hình thời gian hoạt động và tích hợp</p>
      </div>

      {/* Time Rules Configuration */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          ⏰ Cấu hình thời gian
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          Thiết lập giờ mở/đóng cho từng bữa ăn. Khách chỉ có thể đặt món trong khung giờ cho phép.
        </p>

        <div className="space-y-6">
          {(['BREAKFAST', 'LUNCH', 'DINNER'] as MealType[]).map((meal) => (
            <div key={meal} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{MEAL_LABELS[meal].emoji}</span>
                <span className="font-medium text-gray-800">{MEAL_LABELS[meal].label}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Giờ mở
                  </label>
                  <input
                    type="time"
                    value={config[meal].openTime}
                    onChange={(e) => updateMealTime(meal, 'openTime', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Giờ đóng
                  </label>
                  <input
                    type="time"
                    value={config[meal].closeTime}
                    onChange={(e) => updateMealTime(meal, 'closeTime', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-400 mt-2">
                Khung giờ: {config[meal].openTime} - {config[meal].closeTime}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Google Sheets Integration */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          📊 Tích hợp Google Sheets
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          URL của Google Sheet để đồng bộ đơn hàng (dùng để xem nhanh).
        </p>

        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Google Sheet URL
          </label>
          <input
            type="url"
            value={googleSheetUrl}
            onChange={(e) => setGoogleSheetUrl(e.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>

        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>⚠️ Lưu ý:</strong> Để đồng bộ hoạt động, bạn cần cấu hình biến môi trường 
            GOOGLE_SHEETS_ID và GOOGLE_SERVICE_ACCOUNT trên server.
          </p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors disabled:bg-orange-300"
        >
          {saving ? 'Đang lưu...' : '💾 Lưu cấu hình'}
        </button>

        <button
          onClick={resetToDefault}
          disabled={saving}
          className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          🔄 Khôi phục mặc định
        </button>
      </div>

      {/* Environment Info */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <h3 className="font-medium text-gray-700 mb-2">🔧 Biến môi trường cần thiết</h3>
        <ul className="text-sm text-gray-600 space-y-1 font-mono">
          <li>NEXT_PUBLIC_FIREBASE_API_KEY</li>
          <li>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</li>
          <li>NEXT_PUBLIC_FIREBASE_PROJECT_ID</li>
          <li>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</li>
          <li>FIREBASE_ADMIN_PROJECT_ID</li>
          <li>FIREBASE_ADMIN_CLIENT_EMAIL</li>
          <li>FIREBASE_ADMIN_PRIVATE_KEY</li>
          <li>GOOGLE_SHEETS_ID</li>
          <li>GOOGLE_SERVICE_ACCOUNT (JSON)</li>
        </ul>
      </div>
    </div>
  );
}
