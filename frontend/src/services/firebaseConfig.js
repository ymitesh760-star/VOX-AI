import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.storageBucket &&
    firebaseConfig.appId
);

let app = null;
let db = null;
let storage = null;
let initError = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
    storage = getStorage(app);
  } catch (err) {
    initError = err.message;
  }
}

export function getFirebaseStatus() {
  if (!isFirebaseConfigured) {
    return {
      configured: false,
      label: 'Firebase Not Configured',
      detail: 'Running in Demo / Express Mode. Add VITE_FIREBASE_* env vars to enable.'
    };
  }
  if (initError) {
    return {
      configured: false,
      label: 'Firebase Initialization Error',
      detail: initError
    };
  }
  return {
    configured: true,
    label: 'Connected',
    detail: `Project: ${firebaseConfig.projectId}`
  };
}

export { app, db, storage };
