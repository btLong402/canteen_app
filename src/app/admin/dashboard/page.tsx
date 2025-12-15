/**
 * Admin Dashboard Page
 * Thống kê nhanh & Link Google Sheet
 */

'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useOrderStats } from '@/features/admin/hooks';
import { Order } from '@/types';
import { getFirebaseDb } from '@/lib/firebase';

// Stat Card Component
function StatCard({ 
  title, 
  value, 
  icon, 
  color 
}: { 
  title: string; 
  value: number; 
  icon: string; 
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs sm:text-sm text-gray-500 mb-1">{title}</p>
          <p className={`text-2xl sm:text-3xl font-bold ${color}`}>{value}</p>
        </div>
        <div className="text-3xl sm:text-4xl">{icon}</div>
      </div>
    </div>
  );
}

// Recent Order Row - Desktop Table
function OrderRow({ order }: { order: Order }) {
  const time = order.created_at instanceof Date 
    ? order.created_at 
    : new Date(order.created_at);
    
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-3 px-4 text-sm text-gray-600">
        {time.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
      </td>
      <td className="py-3 px-4">
        <p className="font-medium text-gray-800">{order.guest_name}</p>
        <p className="text-xs text-gray-500">{order.guest_dept}</p>
      </td>
      <td className="py-3 px-4">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          order.meal_type === 'BREAKFAST' ? 'bg-orange-100 text-orange-700' :
          order.meal_type === 'LUNCH' ? 'bg-yellow-100 text-yellow-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {order.meal_type === 'BREAKFAST' ? '🌅 Sáng' :
           order.meal_type === 'LUNCH' ? '☀️ Trưa' : '🌆 Tối'}
        </span>
      </td>
      <td className="py-3 px-4 text-sm text-gray-700">{order.selection}</td>
      <td className="py-3 px-4">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
          order.status === 'SYNCED' ? 'bg-green-100 text-green-700' :
          order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {order.status === 'SYNCED' ? '✓ Đã sync' :
           order.status === 'PENDING' ? '⏳ Đang xử lý' : '✗ Lỗi'}
        </span>
      </td>
    </tr>
  );
}

// Recent Order Card - Mobile
function OrderCard({ order }: { order: Order }) {
  const time = order.created_at instanceof Date 
    ? order.created_at 
    : new Date(order.created_at);
    
  return (
    <div className="p-4 border-b border-gray-100 last:border-b-0">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-medium text-gray-800">{order.guest_name}</p>
          <p className="text-xs text-gray-500">{order.guest_dept}</p>
        </div>
        <span className="text-sm text-gray-500">
          {time.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          order.meal_type === 'BREAKFAST' ? 'bg-orange-100 text-orange-700' :
          order.meal_type === 'LUNCH' ? 'bg-yellow-100 text-yellow-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {order.meal_type === 'BREAKFAST' ? '🌅 Sáng' :
           order.meal_type === 'LUNCH' ? '☀️ Trưa' : '🌆 Tối'}
        </span>
        <span className="text-sm text-gray-700">{order.selection}</span>
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ml-auto ${
          order.status === 'SYNCED' ? 'bg-green-100 text-green-700' :
          order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {order.status === 'SYNCED' ? '✓' :
           order.status === 'PENDING' ? '⏳' : '✗'}
        </span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { today, recentOrders, loading, error } = useOrderStats();

  // Google Sheet URL from Firestore settings (fallback '#')
  const [sheetUrl, setSheetUrl] = useState<string>('#');

  // Avoid hydration mismatch: Node vs browser can format vi-VN dates differently.
  const [todayLabel, setTodayLabel] = useState<string>('');
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Ho_Chi_Minh',
    });

    setTodayLabel(formatter.format(new Date()));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = getFirebaseDb();
        if (!db) return;
        const snap = await getDoc(doc(db, 'configs', 'settings'));
        const url = snap.exists() ? (snap.data() as any).google_sheet_url : '';
        if (!cancelled) setSheetUrl(typeof url === 'string' && url.trim() ? url.trim() : '#');
      } catch {
        if (!cancelled) setSheetUrl('#');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600">Tổng quan hệ thống đặt suất ăn</p>
        </div>
        <div className="text-xs sm:text-sm text-gray-500" suppressHydrationWarning>
          {todayLabel}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard 
          title="Tổng đơn hôm nay" 
          value={loading ? 0 : today.total}
          icon="📋" 
          color="text-gray-800"
        />
        <StatCard 
          title="Bữa sáng" 
          value={loading ? 0 : today.breakfast}
          icon="🌅" 
          color="text-orange-500"
        />
        <StatCard 
          title="Bữa trưa" 
          value={loading ? 0 : today.lunch}
          icon="☀️" 
          color="text-yellow-500"
        />
        <StatCard 
          title="Bữa tối" 
          value={loading ? 0 : today.dinner}
          icon="🌆" 
          color="text-purple-500"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Google Sheet Link */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">📊</span> Google Sheets
          </h2>
          <p className="text-gray-600 mb-4">
            Xem và quản lý dữ liệu đơn hàng trực tiếp trên Google Sheets.
          </p>
          <a
            href={sheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
              <path d="M7 12h2v5H7zm4-3h2v8h-2zm4-3h2v11h-2z"/>
            </svg>
            Mở Google Sheet
          </a>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">⚙️</span> Trạng thái hệ thống
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Firebase Firestore</span>
              <span className="flex items-center gap-2 text-green-600 text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Hoạt động
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Google Sheets</span>
              <span className="flex items-center gap-2 text-green-600 text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Hoạt động
              </span>
            </div>
            {error && (
              <div className="p-3 bg-red-50 rounded-lg text-red-600 text-sm">
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 sm:p-6 border-b border-gray-100">
          <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">📝</span> Đơn hàng gần đây
          </h2>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-500">Đang tải...</p>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-4">📭</div>
            <p className="text-gray-500">Chưa có đơn hàng nào hôm nay</p>
          </div>
        ) : (
          <>
            {/* Mobile: Card Layout */}
            <div className="block sm:hidden">
              {recentOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
            
            {/* Desktop: Table Layout */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Giờ</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Khách</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Bữa</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Món</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
