import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
const configModules = import.meta.glob('../../firebase-applet-config.json', { eager: true }) as Record<
  string,
  { default?: Record<string, string> }
>;
const defaultFirebaseConfig = configModules['../../firebase-applet-config.json']?.default ?? {};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || defaultFirebaseConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || defaultFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId,
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID ||
    import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ||
    defaultFirebaseConfig.firestoreDatabaseId
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); 
export const auth = getAuth(app);

let lastOfflineToastAt = 0;
const OFFLINE_TOAST_COOLDOWN_MS = 6000;

export function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export function isOfflineError(error: unknown): boolean {
  if (isBrowserOffline()) return true;
  if (!error) return false;

  const rawMessage =
    error instanceof Error
      ? `${error.message} ${(error as any).code || ''}`
      : typeof error === 'object'
      ? JSON.stringify(error)
      : String(error);

  const lower = rawMessage.toLowerCase();
  return (
    lower.includes('the client is offline') ||
    lower.includes('client is offline') ||
    lower.includes('offline') ||
    lower.includes('unavailable') ||
    lower.includes('network-request-failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('could not reach cloud firestore backend')
  );
}

export function notifyOfflineMode(
  message: string = 'Offline Mode: You appear to be offline. Showing cached data.'
): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (now - lastOfflineToastAt < OFFLINE_TOAST_COOLDOWN_MS) return;
  lastOfflineToastAt = now;
  window.dispatchEvent(
    new CustomEvent('cineindie:offline', {
      detail: { message }
    })
  );
}

// Validation check
async function testConnection() {
  if (isBrowserOffline()) {
    notifyOfflineMode();
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isOfflineError(error)) {
      notifyOfflineMode();
      return;
    }
    console.error("Firestore test connection error:", error);
  }
}
testConnection();
