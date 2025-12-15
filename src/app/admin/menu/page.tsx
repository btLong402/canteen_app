/**
 * Admin Menu Management Page
 * Quản lý thực đơn (Upload ảnh, Sửa text)
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { DayOfWeek, MenuOption } from '@/types';
import { DAY_NAMES } from '@/features/menu/types';
import { ImageUploader, ImageUploaderRef } from '@/features/admin/components';
import { 
  saveBreakfastMenu, 
  saveDailyMenu, 
  getBreakfastMenu,
  getDailyMenu 
} from '@/features/admin/services/menu-service';
import { replaceImage } from '@/features/admin/services/storage-service';

type TabType = 'breakfast' | 'lunch-dinner';

export default function MenuManagementPage() {
  const [activeTab, setActiveTab] = useState<TabType>('breakfast');
  
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Quản lý Menu</h1>
        <p className="text-gray-600">Chỉnh sửa thực đơn hàng tuần</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('breakfast')}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === 'breakfast'
              ? 'text-orange-600 border-b-2 border-orange-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          🌅 Menu Bữa Sáng
        </button>
        <button
          onClick={() => setActiveTab('lunch-dinner')}
          className={`px-4 py-2 font-medium text-sm transition-colors ${
            activeTab === 'lunch-dinner'
              ? 'text-orange-600 border-b-2 border-orange-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          ☀️🌆 Menu Trưa/Tối
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'breakfast' ? (
        <BreakfastMenuEditor />
      ) : (
        <DailyMenuEditor />
      )}
    </div>
  );
}

// ==================== BREAKFAST MENU EDITOR ====================
function BreakfastMenuEditor() {
  const [mains, setMains] = useState('');
  const [toppings, setToppings] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load existing data
  useEffect(() => {
    async function loadData() {
      try {
        const menu = await getBreakfastMenu();
        if (menu) {
          setMains(menu.mains.join('\n'));
          setToppings(menu.toppings.join('\n'));
        }
      } catch (error) {
        console.error('Error loading breakfast menu:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    const mainsArray = mains.split('\n').map(s => s.trim()).filter(Boolean);
    const toppingsArray = toppings.split('\n').map(s => s.trim()).filter(Boolean);

    if (mainsArray.length === 0 || toppingsArray.length === 0) {
      setMessage({ type: 'error', text: 'Vui lòng nhập ít nhất 1 món chính và 1 topping' });
      setSaving(false);
      return;
    }

    const result = await saveBreakfastMenu(mainsArray, toppingsArray);

    if (result.success) {
      setMessage({ type: 'success', text: 'Lưu menu thành công!' });
    } else {
      setMessage({ type: 'error', text: result.error || 'Lưu menu thất bại' });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
        <p className="text-gray-500 mt-4">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-2">
        🌅 Menu Bữa Sáng (Cố định)
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        Menu sáng không đổi theo ngày. Khách sẽ chọn 1 món chính + 1 topping.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Main Dishes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Món chính (mỗi dòng 1 món)
          </label>
          <textarea
            rows={6}
            value={mains}
            onChange={(e) => setMains(e.target.value)}
            placeholder="Cháo&#10;Bún&#10;Phở&#10;Miến&#10;Bánh cuốn"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-mono"
          />
          <p className="text-xs text-gray-400 mt-1">
            {mains.split('\n').filter(Boolean).length} món
          </p>
        </div>

        {/* Toppings */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Topping (mỗi dòng 1 loại)
          </label>
          <textarea
            rows={6}
            value={toppings}
            onChange={(e) => setToppings(e.target.value)}
            placeholder="Bò&#10;Lợn&#10;Gà&#10;Trứng&#10;Chay"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-mono"
          />
          <p className="text-xs text-gray-400 mt-1">
            {toppings.split('\n').filter(Boolean).length} loại
          </p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`mt-4 p-3 rounded-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      {/* Save Button */}
      <div className="mt-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors disabled:bg-orange-300"
        >
          {saving ? 'Đang lưu...' : '💾 Lưu Menu Sáng'}
        </button>
      </div>
    </div>
  );
}

// ==================== DAILY MENU EDITOR ====================
function DailyMenuEditor() {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(2);
  const [selectedMeal, setSelectedMeal] = useState<'LUNCH' | 'DINNER'>('LUNCH');
  const [options, setOptions] = useState<MenuOption[]>([
    { id: 1, name: '', description: '', image_url: '' },
    { id: 2, name: '', description: '', image_url: '' },
  ]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Refs cho ImageUploader để lấy pending files
  const imageUploader1Ref = useRef<ImageUploaderRef>(null);
  const imageUploader2Ref = useRef<ImageUploaderRef>(null);

  // Load data when day/meal changes
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setMessage(null);
      try {
        const menu = await getDailyMenu(selectedMeal, selectedDay);
        if (menu && menu.options) {
          setOptions(menu.options.length >= 2 ? menu.options : [
            menu.options[0] || { id: 1, name: '', description: '', image_url: '' },
            menu.options[1] || { id: 2, name: '', description: '', image_url: '' },
          ]);
        } else {
          // Reset to empty
          setOptions([
            { id: 1, name: '', description: '', image_url: '' },
            { id: 2, name: '', description: '', image_url: '' },
          ]);
        }
      } catch (error) {
        console.error('Error loading menu:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedDay, selectedMeal]);

  const updateOption = (id: number, field: keyof MenuOption, value: string | number) => {
    setOptions(prev => prev.map(opt => 
      opt.id === id ? { ...opt, [field]: value } : opt
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    // Validate
    const valid = options.every(opt => opt.name.trim());
    if (!valid) {
      setMessage({ type: 'error', text: 'Vui lòng nhập tên cho tất cả các món' });
      setSaving(false);
      return;
    }

    try {
      const folder = `menu/${selectedMeal.toLowerCase()}/${selectedDay}`;
      const updatedOptions = [...options];
      
      // Upload ảnh cho option 1 nếu có thay đổi
      const uploader1 = imageUploader1Ref.current;
      if (uploader1?.hasChanges()) {
        const pendingFile = uploader1.getPendingFile();
        const oldUrl = uploader1.getOldImageUrl();
        
        if (pendingFile) {
          setMessage({ type: 'success', text: 'Đang upload ảnh 1...' });
          const result = await replaceImage(pendingFile, folder, oldUrl);
          if (result.success && result.url) {
            updatedOptions[0] = { ...updatedOptions[0], image_url: result.url };
            uploader1.clearPendingFile();
          } else {
            throw new Error(result.error || 'Upload ảnh 1 thất bại');
          }
        }
      }

      // Upload ảnh cho option 2 nếu có thay đổi
      const uploader2 = imageUploader2Ref.current;
      if (uploader2?.hasChanges()) {
        const pendingFile = uploader2.getPendingFile();
        const oldUrl = uploader2.getOldImageUrl();
        
        if (pendingFile) {
          setMessage({ type: 'success', text: 'Đang upload ảnh 2...' });
          const result = await replaceImage(pendingFile, folder, oldUrl);
          if (result.success && result.url) {
            updatedOptions[1] = { ...updatedOptions[1], image_url: result.url };
            uploader2.clearPendingFile();
          } else {
            throw new Error(result.error || 'Upload ảnh 2 thất bại');
          }
        }
      }

      // Lưu menu vào Firestore
      setMessage({ type: 'success', text: 'Đang lưu menu...' });
      const result = await saveDailyMenu(selectedMeal, selectedDay, updatedOptions);

      if (result.success) {
        setOptions(updatedOptions);
        setMessage({ type: 'success', text: 'Lưu menu thành công!' });
      } else {
        throw new Error(result.error || 'Lưu menu thất bại');
      }
    } catch (error) {
      console.error('Save error:', error);
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Đã có lỗi xảy ra' 
      });
    } finally {
      setSaving(false);
    }
  };

  // Check if there are unsaved changes
  const hasImageChanges = () => {
    return imageUploader1Ref.current?.hasChanges() || imageUploader2Ref.current?.hasChanges();
  };

  return (
    <div className="space-y-6">
      {/* Selectors */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Day Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chọn ngày
            </label>
            <select 
              value={selectedDay}
              onChange={(e) => setSelectedDay(Number(e.target.value) as DayOfWeek)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {([2, 3, 4, 5, 6, 7, 8] as DayOfWeek[]).map(day => (
                <option key={day} value={day}>{DAY_NAMES[day]}</option>
              ))}
            </select>
          </div>

          {/* Meal Type Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại bữa
            </label>
            <select
              value={selectedMeal}
              onChange={(e) => setSelectedMeal(e.target.value as 'LUNCH' | 'DINNER')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="LUNCH">☀️ Bữa trưa</option>
              <option value="DINNER">🌆 Bữa tối</option>
            </select>
          </div>
        </div>
      </div>

      {/* Menu Editor */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          📝 {selectedMeal === 'LUNCH' ? 'Bữa trưa' : 'Bữa tối'} - {DAY_NAMES[selectedDay]}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          Mỗi bữa có 2 lựa chọn. Khách sẽ chọn 1 trong 2 suất.
        </p>

        {loading ? (
          <div className="py-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Option 1 */}
            <div className="border border-gray-200 rounded-xl p-4">
              <h3 className="font-medium text-gray-700 mb-4">Lựa chọn 1</h3>

              {/* Image Upload */}
              <div className="mb-4">
                <label className="block text-sm text-gray-600 mb-2">Ảnh món ăn</label>
                <ImageUploader
                  ref={imageUploader1Ref}
                  currentImageUrl={options[0]?.image_url}
                />
              </div>

              {/* Name */}
              <div className="mb-4">
                <label className="block text-sm text-gray-600 mb-1">Tên món chính *</label>
                <input
                  type="text"
                  value={options[0]?.name || ''}
                  onChange={(e) => updateOption(1, 'name', e.target.value)}
                  placeholder="VD: Gà rang gừng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">Món phụ kèm theo</label>
                <input
                  type="text"
                  value={options[0]?.description || ''}
                  onChange={(e) => updateOption(1, 'description', e.target.value)}
                  placeholder="VD: Nem rán, Canh rau"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </div>

            {/* Option 2 */}
            <div className="border border-gray-200 rounded-xl p-4">
              <h3 className="font-medium text-gray-700 mb-4">Lựa chọn 2</h3>

              {/* Image Upload */}
              <div className="mb-4">
                <label className="block text-sm text-gray-600 mb-2">Ảnh món ăn</label>
                <ImageUploader
                  ref={imageUploader2Ref}
                  currentImageUrl={options[1]?.image_url}
                />
              </div>

              {/* Name */}
              <div className="mb-4">
                <label className="block text-sm text-gray-600 mb-1">Tên món chính *</label>
                <input
                  type="text"
                  value={options[1]?.name || ''}
                  onChange={(e) => updateOption(2, 'name', e.target.value)}
                  placeholder="VD: Cá kho"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">Món phụ kèm theo</label>
                <input
                  type="text"
                  value={options[1]?.description || ''}
                  onChange={(e) => updateOption(2, 'description', e.target.value)}
                  placeholder="VD: Đậu sốt cà, Canh cải"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Unsaved changes warning */}
        {hasImageChanges() && !saving && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-700">
              ⚠️ Có ảnh mới chưa được lưu. Nhấn &quot;Lưu&quot; để upload và cập nhật menu.
            </p>
          </div>
        )}

        {/* Message */}
        {message && (
          <div className={`mt-4 p-3 rounded-lg ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        {/* Save Button */}
        <div className="mt-6">
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors disabled:bg-orange-300"
          >
            {saving ? '⏳ Đang lưu...' : `💾 Lưu Menu ${selectedMeal === 'LUNCH' ? 'Trưa' : 'Tối'} ${DAY_NAMES[selectedDay]}`}
          </button>
        </div>
      </div>
    </div>
  );
}
