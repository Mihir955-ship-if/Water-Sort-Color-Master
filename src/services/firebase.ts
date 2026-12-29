import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { GameSaveData, LeaderboardEntry } from '../types/game';
import { computeSummaryStats } from './storage';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

function sanitizeDisplayName(raw: string | null | undefined): string {
  const cleaned = (raw || 'Player').trim().replace(/\s+/g, ' ');
  return cleaned.length > 0 ? cleaned.slice(0, 40) : 'Player';
}

export interface RemoteUserProgress {
  ownerId: string;
  displayName: string;
  currentLevel: number;
  maxUnlockedLevel: number;
  totalStars: number;
  levelsCompleted: number;
  dailyStreak: number;
  hintsRemaining: number;
  totalWins: number;
  bestScore: number;
  language: 'en' | 'bn';
}

export async function syncProgressToCloud(save: GameSaveData): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !navigator.onLine) return false;

  const stats = computeSummaryStats(save);
  const displayName = sanitizeDisplayName(user.displayName || save.playerName);
  const safeLevelsCompleted = Math.max(0, Math.min(500, Math.floor(stats.levelsCompleted)));
  const safeStars = Math.max(0, Math.min(safeLevelsCompleted * 3, Math.floor(stats.totalStars)));
  const safeStreak = Math.max(0, Math.min(3650, Math.floor(save.dailyStreak)));
  const maxAllowedScore = safeLevelsCompleted * 1100 + safeStreak * 50 + 5000;
  const safeBestScore = Math.max(0, Math.min(maxAllowedScore, Math.min(600000, Math.floor(stats.bestScore))));

  const userPath = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), {
      ownerId: user.uid,
      displayName,
      currentLevel: Math.max(1, Math.min(500, Math.floor(save.currentLevel))),
      maxUnlockedLevel: Math.max(1, Math.min(500, Math.floor(save.maxUnlockedLevel))),
      totalStars: safeStars,
      levelsCompleted: safeLevelsCompleted,
      dailyStreak: safeStreak,
      hintsRemaining: Math.max(0, Math.min(999, Math.floor(save.hintsRemaining))),
      totalWins: Math.max(0, Math.min(100000, Math.floor(save.totalWins))),
      bestScore: safeBestScore,
      language: save.settings.language === 'bn' ? 'bn' : 'en',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const lbPath = `leaderboard/${user.uid}`;
  try {
    await setDoc(doc(db, 'leaderboard', user.uid), {
      uid: user.uid,
      displayName,
      totalStars: safeStars,
      levelsCompleted: safeLevelsCompleted,
      dailyStreak: safeStreak,
      bestScore: safeBestScore,
      updatedAtMs: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }

  return true;
}

export async function fetchUserProgressFromCloud(uid: string): Promise<RemoteUserProgress | null> {
  if (!navigator.onLine) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as RemoteUserProgress;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!navigator.onLine) return [];
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      orderBy('bestScore', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LeaderboardEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
