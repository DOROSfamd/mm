import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getDatabase, type Database } from 'firebase/database';
import { getFirestore, doc, getDocFromServer, type Firestore } from 'firebase/firestore';
import appletConfig from '@/firebase-applet-config.json';

interface ResolvedFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  firestoreDatabaseId: string;
  databaseURL?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

const env = import.meta.env;

export const firebaseConfig: ResolvedFirebaseConfig = {
  apiKey: (env.VITE_FIREBASE_API_KEY as string) || appletConfig.apiKey || '',
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string) || appletConfig.authDomain || '',
  projectId: (env.VITE_FIREBASE_PROJECT_ID as string) || appletConfig.projectId || '',
  appId: (env.VITE_FIREBASE_APP_ID as string) || appletConfig.appId || '',
  firestoreDatabaseId:
    (env.VITE_FIREBASE_FIRESTORE_DATABASE_ID as string) || appletConfig.firestoreDatabaseId || '(default)',
  databaseURL: (env.VITE_FIREBASE_DATABASE_URL as string) || undefined,
  storageBucket: appletConfig.storageBucket || undefined,
  messagingSenderId: appletConfig.messagingSenderId || undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

export const isRtdbConfigured = Boolean(isFirebaseConfigured && firebaseConfig.databaseURL);

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let rtdbInstance: Database | null = null;

if (isFirebaseConfigured) {
  appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  authInstance = getAuth(appInstance);
  if (firebaseConfig.databaseURL) {
    try {
      rtdbInstance = getDatabase(appInstance, firebaseConfig.databaseURL);
    } catch (err) {
      console.warn('Realtime Database initialization skipped:', err);
      rtdbInstance = null;
    }
  }
}

export const firebaseApp = appInstance;
export const db = dbInstance;
export const auth = authInstance;
export const rtdb = rtdbInstance;

let connectionTested = false;

export async function testFirestoreConnection(): Promise<boolean> {
  if (!dbInstance || connectionTested) return Boolean(dbInstance);
  connectionTested = true;
  try {
    await getDocFromServer(doc(dbInstance, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('offline')) {
      console.error('Firestore appears offline. Please verify Firebase configuration.');
      return false;
    }
    return true;
  }
}
