/**
 * Firebase Admin Configuration
 * Sử dụng cho server-side (API Routes)
 * CHÚ Ý: Chỉ import file này trong API routes hoặc server components
 */

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getStorage, Storage } from 'firebase-admin/storage';

// Lấy Service Account credentials từ environment
function getServiceAccount() {
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  
  // Kiểm tra xem có đủ config không
  if (!projectId || !clientEmail || !privateKey) {
    console.warn('Firebase Admin: Missing configuration. Some features may not work.');
    return null;
  }
  
  // Private key có thể chứa \\n thay vì newline thực
  const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');
  
  return {
    projectId,
    clientEmail,
    privateKey: formattedPrivateKey,
  };
}

// Initialize Firebase Admin App (singleton pattern)
function getFirebaseAdminApp(): App | null {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  
  const serviceAccount = getServiceAccount();
  
  if (!serviceAccount) {
    return null;
  }
  
  return initializeApp({
    credential: cert(serviceAccount),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

// Lazy initialization để tránh lỗi khi build
let _adminAuth: Auth | null = null;
let _adminDb: Firestore | null = null;
let _adminStorage: Storage | null = null;

export function getAdminAuth(): Auth {
  if (!_adminAuth) {
    const app = getFirebaseAdminApp();
    if (!app) {
      throw new Error('Firebase Admin is not configured. Please check your environment variables.');
    }
    _adminAuth = getAuth(app);
  }
  return _adminAuth;
}

export function getAdminDb(): Firestore {
  if (!_adminDb) {
    const app = getFirebaseAdminApp();
    if (!app) {
      throw new Error('Firebase Admin is not configured. Please check your environment variables.');
    }
    _adminDb = getFirestore(app);
  }
  return _adminDb;
}

export function getAdminStorage(): Storage {
  if (!_adminStorage) {
    const app = getFirebaseAdminApp();
    if (!app) {
      throw new Error('Firebase Admin is not configured. Please check your environment variables.');
    }
    _adminStorage = getStorage(app);
  }
  return _adminStorage;
}

// Export getters thay vì instances trực tiếp
export const adminAuth = {
  get instance() { return getAdminAuth(); },
  verifyIdToken: (...args: Parameters<Auth['verifyIdToken']>) => getAdminAuth().verifyIdToken(...args),
  createSessionCookie: (...args: Parameters<Auth['createSessionCookie']>) => getAdminAuth().createSessionCookie(...args),
};

export const adminDb = {
  get instance() { return getAdminDb(); },
  collection: (...args: Parameters<Firestore['collection']>) => getAdminDb().collection(...args),
  doc: (...args: Parameters<Firestore['doc']>) => getAdminDb().doc(...args),
};

export const adminStorage = {
  get instance() { return getAdminStorage(); },
  bucket: (...args: Parameters<Storage['bucket']>) => getAdminStorage().bucket(...args),
};

export default { adminAuth, adminDb, adminStorage };
