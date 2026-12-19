import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  DocumentReference,
  DocumentSnapshot,
  getDoc,
  getDocFromServer,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, extractFirestoreErrorCode, handleFirestoreError, OperationType } from '../lib/firebase';
import { isAdminUser } from './projectRepository';
import { AccountRecord, sanitizeAccountId } from '../utils/accountDirectory';

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isFirestoreTimestamp(val: unknown): val is Timestamp {
  return (
    val instanceof Timestamp ||
    Boolean(val && typeof val === 'object' && typeof (val as { toDate?: unknown }).toDate === 'function')
  );
}

async function getDocPreferServer(ref: DocumentReference): Promise<DocumentSnapshot> {
  try {
    return await getDocFromServer(ref);
  } catch (err) {
    const code = extractFirestoreErrorCode(err);
    const msg = err instanceof Error ? err.message : String(err);
    if (code === 'unavailable' || msg.toLowerCase().includes('offline')) {
      return getDoc(ref);
    }
    throw err;
  }
}

export function normalizeAccountRecord(
  raw: Record<string, unknown>,
  fallbackId?: string
): AccountRecord {
  const email = typeof raw.email === 'string' ? raw.email.trim() : '';
  const id = sanitizeAccountId(
    typeof raw.id === 'string' && raw.id ? raw.id : fallbackId || email
  );
  return {
    id,
    email,
    label: typeof raw.label === 'string' ? raw.label : '',
    phoneNumber: typeof raw.phoneNumber === 'string' ? raw.phoneNumber : '',
    recoveryEmail: typeof raw.recoveryEmail === 'string' ? raw.recoveryEmail : '',
    platforms: Array.isArray(raw.platforms)
      ? raw.platforms.map((p) => String(p).trim()).filter(Boolean).slice(0, 10)
      : [],
    note: typeof raw.note === 'string' ? raw.note : '',
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : undefined,
    createdAt: raw.createdAt,
    syncedAt: raw.syncedAt,
  };
}

export function subscribeAccountRecords(
  user: User,
  onData: (accounts: AccountRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!isAdminUser(user)) {
    onData([]);
    return () => {};
  }

  const accountsRef = collection(db, 'accounts');
  const q = query(accountsRef);

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        normalizeAccountRecord(d.data() as Record<string, unknown>, d.id)
      );
      onData(list);
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, 'accounts');
    }
  );
}

export async function saveAccountRecord(
  record: AccountRecord,
  user: User
): Promise<void> {
  const cleanEmail = record.email.trim().toLowerCase();
  if (cleanEmail.length < 3 || cleanEmail.length > 120 || !EMAIL_FORMAT_REGEX.test(cleanEmail)) {
    throw new Error('올바른 계정 이메일 주소를 입력해 주세요.');
  }
  const cleanRecovery = (record.recoveryEmail || '').trim().toLowerCase();
  if (cleanRecovery && (cleanRecovery.length > 120 || !EMAIL_FORMAT_REGEX.test(cleanRecovery))) {
    throw new Error('올바른 복구 이메일 주소를 입력해 주세요.');
  }

  const cleanId = sanitizeAccountId(record.id || cleanEmail);
  const docRef = doc(db, 'accounts', cleanId);
  let existingSnap: DocumentSnapshot;
  try {
    existingSnap = await getDocPreferServer(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `accounts/${cleanId}`);
  }
  const existingData = existingSnap.exists()
    ? (existingSnap.data() as Record<string, unknown>)
    : undefined;

  const ownerUid =
    existingData &&
    typeof existingData.ownerUid === 'string' &&
    existingData.ownerUid.trim().length > 0
      ? existingData.ownerUid
      : user.uid;

  const createdAt =
    existingData && isFirestoreTimestamp(existingData.createdAt)
      ? existingData.createdAt
      : serverTimestamp();

  const payload: Record<string, unknown> = {
    id: cleanId,
    email: cleanEmail.slice(0, 120),
    label: (record.label || '').trim().slice(0, 80),
    phoneNumber: (record.phoneNumber || '').trim().slice(0, 40),
    recoveryEmail: (record.recoveryEmail || '').trim().toLowerCase().slice(0, 120),
    platforms: (record.platforms || [])
      .map((p) => String(p).trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 10),
    note: (record.note || '').trim().slice(0, 2000),
    ownerUid: ownerUid.slice(0, 128),
    createdAt,
    syncedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `accounts/${cleanId}`);
  }
}

export async function deleteAccountRecord(accountId: string): Promise<void> {
  const cleanId = sanitizeAccountId(accountId);
  try {
    await deleteDoc(doc(db, 'accounts', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `accounts/${cleanId}`);
  }
}
