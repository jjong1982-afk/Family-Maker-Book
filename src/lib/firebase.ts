import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: Pass the named firestoreDatabaseId from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIRESTORE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;
export const SUPER_ADMIN_EMAIL = 'jjong1982@gmail.com';
export const ADMIN_EMAIL = SUPER_ADMIN_EMAIL;
export const CLIENT_BUILD_TAG = '2026.12.09-sync-diag-v2';

export interface HostingEnvironmentInfo {
  origin: string;
  hostname: string;
  environmentLabel: string;
  isPotentiallyStaleHost: boolean;
}

export function detectHostingEnvironment(): HostingEnvironmentInfo {
  if (typeof window === 'undefined') {
    return {
      origin: '',
      hostname: '',
      environmentLabel: '서버 / 빌드 환경',
      isPotentiallyStaleHost: false,
    };
  }
  const { origin, hostname } = window.location;
  const lowerHost = hostname.toLowerCase();
  if (lowerHost.includes('ais-dev-') || lowerHost === 'localhost' || lowerHost === '127.0.0.1') {
    return {
      origin,
      hostname,
      environmentLabel: 'AI Studio 개발 미리보기 (최신 코드)',
      isPotentiallyStaleHost: false,
    };
  }
  if (lowerHost.includes('ais-pre-')) {
    return {
      origin,
      hostname,
      environmentLabel: 'AI Studio 공유 앱 URL (재배포 필요 여부 확인)',
      isPotentiallyStaleHost: true,
    };
  }
  if (lowerHost.includes('vercel.app')) {
    return {
      origin,
      hostname,
      environmentLabel: 'Vercel 배포 URL (GitHub 최신 Push 반영 확인)',
      isPotentiallyStaleHost: true,
    };
  }
  return {
    origin,
    hostname,
    environmentLabel: `외부 호스트 (${hostname})`,
    isPotentiallyStaleHost: false,
  };
}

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

export function extractFirestoreErrorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error && typeof (error as { code?: unknown }).code === 'string') {
    return (error as { code: string }).code;
  }
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.toLowerCase().includes('missing or insufficient permissions') || msg.includes('permission-denied')) {
    return 'permission-denied';
  }
  if (msg.toLowerCase().includes('client is offline') || msg.toLowerCase().includes('unavailable')) {
    return 'unavailable';
  }
  return 'unknown';
}

export function parseFirestoreErrorInfo(raw: unknown): FirestoreErrorInfo | null {
  const text = raw instanceof Error ? raw.message : typeof raw === 'string' ? raw : '';
  if (!text.trim().startsWith('{')) return null;
  try {
    const parsed = JSON.parse(text) as Partial<FirestoreErrorInfo>;
    if (typeof parsed.error === 'string' && typeof parsed.operationType === 'string') {
      return {
        error: parsed.error,
        operationType: parsed.operationType as OperationType,
        path: parsed.path ?? null,
        authInfo: parsed.authInfo ?? {},
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: the client is offline.');
      return false;
    }
    // Permission denied still confirms active network connectivity to Firestore
    return true;
  }
}

void testConnection();
