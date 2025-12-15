/**
 * Seed Data Script
 * Tạo dữ liệu mẫu cho Firestore
 * 
 * Cách chạy:
 * 1. Đảm bảo đã cấu hình FIREBASE_ADMIN_* trong .env.local
 * 2. npx ts-node --compiler-options '{"module":"commonjs"}' scripts/seed-data.ts
 * 
 * Hoặc sử dụng tsx:
 * npx tsx scripts/seed-data.ts
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize Firebase Admin
function initFirebaseAdmin() {
  if (getApps().length > 0) {
    return getFirestore();
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.error('❌ Missing Firebase Admin credentials');
    console.log('Required env vars:');
    console.log('  - FIREBASE_ADMIN_PROJECT_ID');
    console.log('  - FIREBASE_ADMIN_CLIENT_EMAIL');
    console.log('  - FIREBASE_ADMIN_PRIVATE_KEY');
    process.exit(1);
  }

  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId,
  });

  return getFirestore();
}

async function seedData() {
  console.log('🌱 Starting seed data...\n');

  const db = initFirebaseAdmin();

  // 1. Seed Time Rules Config
  console.log('⏰ Seeding time rules...');
  await db.collection('configs').doc('time_rules').set({
    BREAKFAST: {
      open_time: '06:00',
      close_time: '08:30',
    },
    LUNCH: {
      open_time: '10:30',
      close_time: '12:30',
    },
    DINNER: {
      open_time: '16:30',
      close_time: '18:30',
    },
  });
  console.log('   ✅ configs/time_rules created');

  // 2. Seed Settings
  console.log('\n📊 Seeding settings...');
  await db.collection('configs').doc('settings').set({
    google_sheet_url: '',
    updated_at: new Date().toISOString(),
  });
  console.log('   ✅ configs/settings created');

  // 3. Seed Breakfast Menu (Fixed)
  console.log('\n🌅 Seeding breakfast menu...');
  await db.collection('menus').doc('BREAKFAST_DEFAULT').set({
    type: 'BREAKFAST',
    mains: ['Cháo', 'Bún', 'Phở', 'Miến', 'Bánh cuốn'],
    toppings: ['Bò', 'Lợn', 'Gà', 'Trứng', 'Chay'],
    updated_at: new Date().toISOString(),
  });
  console.log('   ✅ menus/BREAKFAST_DEFAULT created');

  // 4. Seed Lunch Menus (by day of week)
  console.log('\n☀️ Seeding lunch menus...');
  const lunchMenus = [
    { day: 2, dayName: 'Thứ 2', options: [
      { id: 1, name: 'Gà rang gừng', description: 'Nem rán, Canh rau', image_url: '' },
      { id: 2, name: 'Cá kho', description: 'Đậu sốt cà, Canh cải', image_url: '' },
    ]},
    { day: 3, dayName: 'Thứ 3', options: [
      { id: 1, name: 'Thịt lợn kho tàu', description: 'Rau muống xào, Canh bí', image_url: '' },
      { id: 2, name: 'Bò xào hành tây', description: 'Đậu hũ non, Canh rau', image_url: '' },
    ]},
    { day: 4, dayName: 'Thứ 4', options: [
      { id: 1, name: 'Gà chiên mắm', description: 'Canh chua, Rau luộc', image_url: '' },
      { id: 2, name: 'Cá sốt cà', description: 'Đậu phụ rán, Canh rau', image_url: '' },
    ]},
    { day: 5, dayName: 'Thứ 5', options: [
      { id: 1, name: 'Sườn xào chua ngọt', description: 'Nem rán, Canh bầu', image_url: '' },
      { id: 2, name: 'Bò kho', description: 'Rau sống, Bánh mì', image_url: '' },
    ]},
    { day: 6, dayName: 'Thứ 6', options: [
      { id: 1, name: 'Gà nướng', description: 'Xôi, Rau trộn', image_url: '' },
      { id: 2, name: 'Cá chiên', description: 'Canh chua, Rau luộc', image_url: '' },
    ]},
    { day: 7, dayName: 'Thứ 7', options: [
      { id: 1, name: 'Phở bò', description: 'Giá, rau thơm', image_url: '' },
      { id: 2, name: 'Bún chả', description: 'Nem rán, Nước mắm', image_url: '' },
    ]},
    { day: 8, dayName: 'Chủ nhật', options: [
      { id: 1, name: 'Cơm gà Hải Nam', description: 'Súp, Dưa leo', image_url: '' },
      { id: 2, name: 'Mì Quảng', description: 'Bánh tráng, Rau sống', image_url: '' },
    ]},
  ];

  for (const menu of lunchMenus) {
    await db.collection('menus').doc(`LUNCH_${menu.day}`).set({
      type: 'LUNCH',
      day_of_week: menu.day,
      options: menu.options,
      updated_at: new Date().toISOString(),
    });
    console.log(`   ✅ menus/LUNCH_${menu.day} (${menu.dayName}) created`);
  }

  // 5. Seed Dinner Menus (by day of week)
  console.log('\n🌆 Seeding dinner menus...');
  const dinnerMenus = [
    { day: 2, dayName: 'Thứ 2', options: [
      { id: 1, name: 'Thịt nướng', description: 'Bún, Nước mắm', image_url: '' },
      { id: 2, name: 'Cháo lòng', description: 'Quẩy, Rau thơm', image_url: '' },
    ]},
    { day: 3, dayName: 'Thứ 3', options: [
      { id: 1, name: 'Gà luộc', description: 'Xôi, Rau thơm', image_url: '' },
      { id: 2, name: 'Bún riêu', description: 'Giò, Rau sống', image_url: '' },
    ]},
    { day: 4, dayName: 'Thứ 4', options: [
      { id: 1, name: 'Lẩu thái', description: 'Rau, Bún', image_url: '' },
      { id: 2, name: 'Cơm rang', description: 'Trứng, Dưa leo', image_url: '' },
    ]},
    { day: 5, dayName: 'Thứ 5', options: [
      { id: 1, name: 'Nem nướng', description: 'Bánh tráng, Rau', image_url: '' },
      { id: 2, name: 'Phở gà', description: 'Giá, Rau thơm', image_url: '' },
    ]},
    { day: 6, dayName: 'Thứ 6', options: [
      { id: 1, name: 'Bún bò Huế', description: 'Rau sống, Chanh', image_url: '' },
      { id: 2, name: 'Bánh xèo', description: 'Rau cuốn, Nước mắm', image_url: '' },
    ]},
    { day: 7, dayName: 'Thứ 7', options: [
      { id: 1, name: 'Lẩu gà lá é', description: 'Mì, Rau các loại', image_url: '' },
      { id: 2, name: 'Cháo vịt', description: 'Bánh quẩy', image_url: '' },
    ]},
    { day: 8, dayName: 'Chủ nhật', options: [
      { id: 1, name: 'BBQ tổng hợp', description: 'Rau củ, Nước sốt', image_url: '' },
      { id: 2, name: 'Bún thịt nướng', description: 'Chả giò, Rau thơm', image_url: '' },
    ]},
  ];

  for (const menu of dinnerMenus) {
    await db.collection('menus').doc(`DINNER_${menu.day}`).set({
      type: 'DINNER',
      day_of_week: menu.day,
      options: menu.options,
      updated_at: new Date().toISOString(),
    });
    console.log(`   ✅ menus/DINNER_${menu.day} (${menu.dayName}) created`);
  }

  // 6. Create sample order (optional)
  console.log('\n📝 Creating sample order...');
  const sampleOrderId = `ORDER_${Date.now()}`;
  await db.collection('orders').doc(sampleOrderId).set({
    guest_name: 'Nguyễn Văn Test',
    department: 'IT',
    meal_type: 'LUNCH',
    selected_items: 'Gà rang gừng + Nem rán, Canh rau',
    order_time: new Date().toISOString(),
    synced_to_sheet: false,
  });
  console.log(`   ✅ orders/${sampleOrderId} created`);

  console.log('\n🎉 Seed data completed successfully!');
  console.log('\n📌 Summary:');
  console.log('   - configs/time_rules: Cấu hình giờ mở/đóng');
  console.log('   - configs/settings: Cài đặt hệ thống');
  console.log('   - menus/BREAKFAST_DEFAULT: Menu sáng (cố định)');
  console.log('   - menus/LUNCH_2 ~ LUNCH_8: Menu trưa (theo thứ)');
  console.log('   - menus/DINNER_2 ~ DINNER_8: Menu tối (theo thứ)');
  console.log('   - orders/ORDER_*: Đơn hàng mẫu');
  console.log('\n✨ Bạn có thể truy cập Firebase Console để xem dữ liệu.');
}

// Run
seedData().catch(console.error);
