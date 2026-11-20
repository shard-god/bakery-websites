import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

/**
 * Firebase Client Configuration
 * Reads from environment variables (VITE_FIREBASE_*).
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

/**
 * Helper to check whether Firebase credentials have been configured
 * or if the application is currently running in local Setup / Demonstration mode.
 */
export function isFirebaseConfigured(): boolean {
  const apiKey = firebaseConfig.apiKey;
  const projectId = firebaseConfig.projectId;

  if (!apiKey || !projectId) return false;
  // Check for placeholder defaults
  if (apiKey.includes('Placeholder') || apiKey.includes('YourApiKey')) return false;
  if (projectId === 'unusual-desserts' && !apiKey.startsWith('AIzaSy')) return false;

  return true;
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    console.info('✓ Google Firebase initialized successfully.');
  } catch (err) {
    console.warn('Firebase initialization warning:', err);
  }
} else {
  console.info('ℹ Running in Setup & Demonstration Mode. Connect real Firebase credentials in .env to enable cloud synchronization.');
}

export { app, auth, db, storage };
