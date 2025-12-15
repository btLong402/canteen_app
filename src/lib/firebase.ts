/**
 * Firebase Client Configuration
 * Sử dụng cho client-side (React components)
 */

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { 
  getFirestore, 
  Firestore, 
  enableNetwork,
  disableNetwork,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if config is valid
function isConfigValid(): boolean {
  return !!(firebaseConfig.apiKey && firebaseConfig.projectId);
}

// Initialize Firebase App (singleton pattern)
function getFirebaseApp(): FirebaseApp | null {
  if (!isConfigValid()) {
    console.warn(
      'Firebase configuration is missing. Please check your environment variables.'
    );
    return null;
  }
  
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(firebaseConfig);
}

// Lazy getters để tránh lỗi khi SSR/build
let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;
let _storage: FirebaseStorage | null = null;
let _authInitialized = false;

export function getFirebaseAuth(): Auth | null {
  if (typeof window === 'undefined') return null;
  
  if (!_auth) {
    if (!_app) _app = getFirebaseApp();
    if (!_app) return null;
    _auth = getAuth(_app);
    
    // Set persistence to LOCAL (survives browser restart)
    if (!_authInitialized) {
      _authInitialized = true;
      setPersistence(_auth, browserLocalPersistence).catch(console.error);
    }
  }
  return _auth;
}

export function getFirebaseDb(): Firestore | null {
  if (typeof window === 'undefined') return null;
  
  if (!_db) {
    if (!_app) _app = getFirebaseApp();
    if (!_app) return null;
    
    try {
      // Initialize with persistent cache for offline support
      _db = initializeFirestore(_app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } catch (error) {
      // Fallback if already initialized
      _db = getFirestore(_app);
    }
  }
  return _db;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  if (typeof window === 'undefined') return null;
  
  if (!_storage) {
    if (!_app) _app = getFirebaseApp();
    if (!_app) return null;
    _storage = getStorage(_app);
  }
  return _storage;
}

// Helper để reconnect khi online
export async function reconnectFirestore(): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    try {
      await enableNetwork(db);
      console.log('Firestore reconnected');
    } catch (error) {
      console.error('Failed to reconnect Firestore:', error);
    }
  }
}

// Helper để disconnect (for testing)
export async function disconnectFirestore(): Promise<void> {
  const db = getFirebaseDb();
  if (db) {
    await disableNetwork(db);
  }
}

// Export convenient getters
// CHÚ Ý: Chỉ sử dụng trong client components (use client)
export const auth = {
  get instance() { return getFirebaseAuth(); }
};

export const db = {
  get instance() { return getFirebaseDb(); }
};

export const storage = {
  get instance() { return getFirebaseStorage(); }
};

// Export actual instances for direct use (careful - may throw at build time)
export { getFirebaseApp, getFirebaseAuth as getAuth, getFirebaseDb as getDb, getFirebaseStorage as getStorage };
