import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  query,
  Query,
  QuerySnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BuilderRole,
  INITIAL_PROJECTS,
  inferCreator,
  LOCAL_STORAGE_RECOVERY_KEY,
  ManagedProject,
  normalizeScreenshots,
  PortfolioProject,
  ProjectFilterGroup,
  ProjectTheme,
  sanitizeProjectId,
  sanitizePublicProject,
  sortProjectsChronologically,
  toPrivateAppPayload,
  toShowcasePayload,
} from '../data/projects';
import {
  ADMIN_EMAIL,
  CLIENT_BUILD_TAG,
  db,
  detectHostingEnvironment,
  extractFirestoreErrorCode,
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export function isAdminUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  return Boolean(
    user.emailVerified && user.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

function normalizeFilterGroup(raw: unknown): ProjectFilterGroup {
  if (raw === 'Windows 앱' || raw === '주니어 빌더' || raw === '웹 앱') return raw;
  return '웹 앱';
}

function normalizeBuilder(raw: unknown): BuilderRole {
  if (
    raw === '수석 빌더 (Lead Builder)' ||
    raw === '주니어 빌더 (Junior Builder)' ||
    raw === '함께 제작 (Lead & Junior)'
  ) {
    return raw;
  }
  if (typeof raw === 'string' && raw.includes('주니어')) {
    return '주니어 빌더 (Junior Builder)';
  }
  if (typeof raw === 'string' && raw.includes('함께')) {
    return '함께 제작 (Lead & Junior)';
  }
  return '수석 빌더 (Lead Builder)';
}

function normalizeTheme(raw: unknown): ProjectTheme {
  if (
    raw === 'study' ||
    raw === 'market' ||
    raw === 'zami' ||
    raw === 'pdf' ||
    raw === 'edu' ||
    raw === 'family'
  ) {
    return raw;
  }
  return 'study';
}

export function normalizeManagedProject(
  raw: Record<string, unknown>,
  fallbackId?: string
): ManagedProject {
  const id = sanitizeProjectId(
    typeof raw.id === 'string' && raw.id ? raw.id : fallbackId || `app-${Date.now()}`
  );
  const builder = normalizeBuilder(raw.builder);
  const creator = inferCreator(
    builder,
    typeof raw.creator === 'string' ? raw.creator : undefined
  );
  const fallbackMatch = INITIAL_PROJECTS.find((p) => p.id === id);
  const parsedShots = normalizeScreenshots(raw.screenshots);

  return {
    id,
    number:
      typeof raw.number === 'string' && raw.number
        ? raw.number
        : fallbackMatch?.number || 'S-01',
    name: typeof raw.name === 'string' && raw.name ? raw.name : fallbackMatch?.name || '이름 없는 앱',
    category:
      typeof raw.category === 'string' ? raw.category : fallbackMatch?.category || 'FAMILY · TOOL',
    filterGroup: normalizeFilterGroup(raw.filterGroup || fallbackMatch?.filterGroup),
    builder,
    creator,
    type: typeof raw.type === 'string' ? raw.type : fallbackMatch?.type || '웹 앱',
    status: typeof raw.status === 'string' ? raw.status : fallbackMatch?.status || '운영 중',
    theme: normalizeTheme(raw.theme || fallbackMatch?.theme),
    visualLabel:
      typeof raw.visualLabel === 'string'
        ? raw.visualLabel
        : fallbackMatch?.visualLabel || 'FAMILY TOOL',
    visualCaption:
      typeof raw.visualCaption === 'string'
        ? raw.visualCaption
        : fallbackMatch?.visualCaption || '',
    summary:
      typeof raw.summary === 'string' && raw.summary
        ? raw.summary
        : fallbackMatch?.summary || '',
    purpose:
      typeof raw.purpose === 'string' ? raw.purpose : fallbackMatch?.purpose || '',
    highlights: Array.isArray(raw.highlights)
      ? raw.highlights.map(String)
      : fallbackMatch?.highlights || [],
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : fallbackMatch?.tags || [],
    tools: Array.isArray(raw.tools) ? raw.tools.map(String) : fallbackMatch?.tools || [],
    link: typeof raw.link === 'string' ? raw.link : fallbackMatch?.link || '',
    pendingUrl:
      typeof raw.pendingUrl === 'string'
        ? raw.pendingUrl
        : fallbackMatch?.pendingUrl,
    linkNote:
      typeof raw.linkNote === 'string' ? raw.linkNote : fallbackMatch?.linkNote || '',
    startedAt:
      typeof raw.startedAt === 'string' ? raw.startedAt : fallbackMatch?.startedAt || '',
    updatedAt:
      typeof raw.updatedAt === 'string' ? raw.updatedAt : fallbackMatch?.updatedAt || '',
    safetyOrCheckNote:
      typeof raw.safetyOrCheckNote === 'string'
        ? raw.safetyOrCheckNote
        : fallbackMatch?.safetyOrCheckNote || '',
    // Never overwrite existing screenshots; only fall back to default screenshots if missing completely
    // (or if family-maker-book still holds the temporary /og-cover.jpg placeholder)
    screenshots:
      parsedShots.length > 0 &&
      !(id === 'family-maker-book' && parsedShots.every((s) => s.dataUrl === '/og-cover.jpg'))
        ? parsedShots
        : fallbackMatch?.screenshots || [],
    publishPlatform:
      typeof raw.publishPlatform === 'string'
        ? raw.publishPlatform
        : fallbackMatch?.publishPlatform || '',
    aiStudioAccount:
      typeof raw.aiStudioAccount === 'string'
        ? raw.aiStudioAccount
        : fallbackMatch?.aiStudioAccount || '',
    githubAccount:
      typeof raw.githubAccount === 'string'
        ? raw.githubAccount
        : fallbackMatch?.githubAccount || '',
    vercelAccount:
      typeof raw.vercelAccount === 'string'
        ? raw.vercelAccount
        : fallbackMatch?.vercelAccount || '',
    firebaseAccount:
      typeof raw.firebaseAccount === 'string'
        ? raw.firebaseAccount
        : fallbackMatch?.firebaseAccount || '',
    googleAccount:
      typeof raw.googleAccount === 'string'
        ? raw.googleAccount
        : fallbackMatch?.googleAccount || '',
    phoneNumber:
      typeof raw.phoneNumber === 'string'
        ? raw.phoneNumber
        : fallbackMatch?.phoneNumber || '',
    githubRepo:
      typeof raw.githubRepo === 'string'
        ? raw.githubRepo
        : fallbackMatch?.githubRepo || '',
    vercelProject:
      typeof raw.vercelProject === 'string'
        ? raw.vercelProject
        : fallbackMatch?.vercelProject || '',
    firebaseProjectId:
      typeof raw.firebaseProjectId === 'string'
        ? raw.firebaseProjectId
        : fallbackMatch?.firebaseProjectId || '',
    architectureNote:
      typeof raw.architectureNote === 'string'
        ? raw.architectureNote
        : fallbackMatch?.architectureNote || '',
    isPublished: typeof raw.isPublished === 'boolean' ? raw.isPublished : true,
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : undefined,
    createdAt: raw.createdAt,
    syncedAt: raw.syncedAt,
  };
}

export function readRecoveryLocalProjects(): ManagedProject[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_RECOVERY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => normalizeManagedProject(item));
  } catch {
    return [];
  }
}

export function subscribePublicShowcase(
  onData: (projects: PortfolioProject[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const showcaseRef = collection(db, 'showcase');
  return onSnapshot(
    showcaseRef,
    (snapshot) => {
      const firestoreMap = new Map<string, PortfolioProject>();
      for (const d of snapshot.docs) {
        const normalized = sanitizePublicProject(
          normalizeManagedProject(d.data() as Record<string, unknown>, d.id)
        );
        const defMatch = INITIAL_PROJECTS.find((p) => p.id === normalized.id);
        const displayNumber =
          defMatch && /^\d{1,3}$/.test(normalized.number.trim())
            ? defMatch.number
            : normalized.number;
        firestoreMap.set(normalized.id, { ...normalized, number: displayNumber });
      }

      // Preserve every Firestore record verbatim; append any unseeded initial projects cleanly
      const merged = new Map<string, PortfolioProject>(firestoreMap);
      for (const initial of INITIAL_PROJECTS) {
        if (!merged.has(initial.id) && initial.isPublished) {
          merged.set(initial.id, sanitizePublicProject(initial));
        }
      }

      onData(sortProjectsChronologically(Array.from(merged.values())));
    },
    (error) => {
      console.error('Public showcase snapshot warning:', error);
      onError?.(error);
    }
  );
}

export function subscribePrivateApps(
  user: User,
  onData: (projects: ManagedProject[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const appsRef = collection(db, 'apps');
  const q = isAdminUser(user)
    ? query(appsRef)
    : query(appsRef, where('ownerUid', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        normalizeManagedProject(d.data() as Record<string, unknown>, d.id)
      );
      onData(sortProjectsChronologically(list));
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, 'apps');
    }
  );
}

export type SyncStage = 'local' | 'seed' | 'patch' | 'showcase' | 'list';

export interface TokenClaimSnapshot {
  claimEmail: string | null;
  claimEmailVerified: boolean | null;
  refreshed: boolean;
  authTime: string | null;
  error: string | null;
}

export interface CollectionReadStatus {
  source: 'server' | 'cache-fallback' | 'error';
  count: number | null;
  errorCode: string | null;
  errorMessage: string | null;
}

export interface SchemaPreflightIssue {
  appId: string;
  collection: 'apps' | 'showcase';
  violations: string[];
}

export interface SchemaPreflightSummary {
  checkedCount: number;
  failedCount: number;
  issues: SchemaPreflightIssue[];
}

export interface SyncPreflightDiagnostics {
  tokenClaims: TokenClaimSnapshot;
  appsRead: CollectionReadStatus;
  showcaseRead: CollectionReadStatus;
  schemaPreflight: SchemaPreflightSummary;
}

export interface SyncErrorDetail {
  appId: string;
  stage: SyncStage;
  label: string;
  path: string;
  operationType: OperationType;
  errorCode: string;
  rawMessage: string;
  probableCause: string;
  serverDocExists: boolean | null;
  serverReadStatus?: 'server' | 'error' | null;
  schemaViolations?: string[];
}

export interface SyncEnvironmentSnapshot {
  email: string | null;
  uid: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
  origin: string;
  hostname: string;
  environmentLabel: string;
  isPotentiallyStaleHost: boolean;
  projectId: string;
  databaseId: string;
  clientBuildTag: string;
  checkedAt: string;
}

export interface SyncReport {
  recoveredFromLocal: number;
  seededDefaults: number;
  patchedMetadata: number;
  errors: string[];
  errorDetails: SyncErrorDetail[];
  environment: SyncEnvironmentSnapshot;
  preflight?: SyncPreflightDiagnostics;
  writeProbe?: WriteProbeReport;
}

const SHOWCASE_REQUIRED_KEYS = [
  'id',
  'number',
  'name',
  'filterGroup',
  'builder',
  'creator',
  'theme',
  'summary',
  'purpose',
  'ownerUid',
  'createdAt',
  'syncedAt',
] as const;

const SHOWCASE_ALLOWED_KEYS = new Set<string>([
  'id',
  'number',
  'name',
  'category',
  'filterGroup',
  'builder',
  'creator',
  'type',
  'status',
  'theme',
  'visualLabel',
  'visualCaption',
  'summary',
  'purpose',
  'highlights',
  'tags',
  'tools',
  'link',
  'pendingUrl',
  'linkNote',
  'startedAt',
  'updatedAt',
  'screenshots',
  'ownerUid',
  'createdAt',
  'syncedAt',
]);

const PRIVATE_REQUIRED_KEYS = [
  ...SHOWCASE_REQUIRED_KEYS,
  'isPublished',
] as const;

const PRIVATE_ALLOWED_KEYS = new Set<string>([
  ...SHOWCASE_ALLOWED_KEYS,
  'publishPlatform',
  'aiStudioAccount',
  'githubAccount',
  'vercelAccount',
  'firebaseAccount',
  'googleAccount',
  'phoneNumber',
  'githubRepo',
  'vercelProject',
  'firebaseProjectId',
  'architectureNote',
  'safetyOrCheckNote',
  'isPublished',
]);

const SHOT_ALLOWED_KEYS = new Set<string>(['id', 'dataUrl', 'label', 'caption', 'layout']);
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const SAFE_HTTP_REGEX = /^https?:\/\/.*/;
const SAFE_DATA_IMG_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,.*/;
const VALID_FILTER_GROUPS = new Set(['웹 앱', 'Windows 앱', '주니어 빌더']);
const VALID_BUILDERS = new Set([
  '수석 빌더 (Lead Builder)',
  '주니어 빌더 (Junior Builder)',
  '함께 제작 (Lead & Junior)',
]);
const VALID_CREATORS = new Set(['me', 'junior', 'together']);
const VALID_THEMES = new Set(['study', 'market', 'zami', 'pdf', 'edu', 'family']);
const VALID_SHOT_LAYOUTS = new Set(['card', 'tall-mobile', 'tall-desktop']);

export function validatePayloadAgainstRules(
  collectionName: 'apps' | 'showcase',
  appId: string,
  payload: Record<string, unknown>
): string[] {
  const violations: string[] = [];
  const required = collectionName === 'apps' ? PRIVATE_REQUIRED_KEYS : SHOWCASE_REQUIRED_KEYS;
  const allowed = collectionName === 'apps' ? PRIVATE_ALLOWED_KEYS : SHOWCASE_ALLOWED_KEYS;

  if (!VALID_ID_REGEX.test(appId) || appId.length < 1 || appId.length > 128) {
    violations.push(`docId(${appId})`);
  }

  for (const key of required) {
    if (!(key in payload)) violations.push(`missing:${key}`);
  }
  for (const key of Object.keys(payload)) {
    if (!allowed.has(key)) violations.push(`disallowed:${key}`);
  }

  const checkStr = (field: string, minLen: number, maxLen: number, isReq: boolean) => {
    if (!(field in payload)) {
      if (isReq) violations.push(`missing:${field}`);
      return;
    }
    const val = payload[field];
    if (typeof val !== 'string') {
      violations.push(`type:${field}(expected string)`);
      return;
    }
    if (val.length < minLen || val.length > maxLen) {
      violations.push(`len:${field}(${val.length}, allowed ${minLen}..${maxLen})`);
    }
  };

  const checkSafeUrl = (field: string, maxLen: number) => {
    if (!(field in payload) || payload[field] === '') return;
    const val = payload[field];
    if (typeof val !== 'string' || val.length > maxLen || !SAFE_HTTP_REGEX.test(val)) {
      violations.push(`url:${field}`);
    }
  };

  const checkStrList = (field: string, maxItems: number) => {
    if (!(field in payload)) return;
    const val = payload[field];
    if (!Array.isArray(val) || val.length > maxItems) {
      violations.push(`list:${field}(max ${maxItems})`);
      return;
    }
    for (let i = 0; i < val.length; i += 1) {
      if (typeof val[i] !== 'string') {
        violations.push(`listType:${field}[${i}]`);
      }
    }
  };

  checkStr('id', 1, 128, true);
  if (payload.id !== appId) violations.push(`mismatch:id(${String(payload.id)}!=${appId})`);
  checkStr('number', 1, 16, true);
  checkStr('name', 1, 120, true);
  checkStr('category', 0, 60, false);
  if (!VALID_FILTER_GROUPS.has(String(payload.filterGroup ?? ''))) {
    violations.push(`enum:filterGroup(${String(payload.filterGroup)})`);
  }
  if (!VALID_BUILDERS.has(String(payload.builder ?? ''))) {
    violations.push(`enum:builder(${String(payload.builder)})`);
  }
  if (!VALID_CREATORS.has(String(payload.creator ?? ''))) {
    violations.push(`enum:creator(${String(payload.creator)})`);
  }
  checkStr('type', 0, 80, false);
  checkStr('status', 0, 100, false);
  if (!VALID_THEMES.has(String(payload.theme ?? ''))) {
    violations.push(`enum:theme(${String(payload.theme)})`);
  }
  checkStr('visualLabel', 0, 80, false);
  checkStr('visualCaption', 0, 160, false);
  checkStr('summary', 1, 2500, true);
  checkStr('purpose', 0, 2500, true);
  checkStrList('highlights', 10);
  checkStrList('tags', 12);
  checkStrList('tools', 15);
  checkSafeUrl('link', 500);
  checkSafeUrl('pendingUrl', 500);
  checkStr('linkNote', 0, 200, false);
  checkStr('startedAt', 0, 30, false);
  checkStr('updatedAt', 0, 30, false);
  checkStr('ownerUid', 1, 128, true);

  if ('screenshots' in payload) {
    const shots = payload.screenshots;
    if (!Array.isArray(shots) || shots.length > 20) {
      violations.push('list:screenshots(max 20)');
    } else {
      for (let i = 0; i < shots.length; i += 1) {
        const shot = shots[i];
        if (!shot || typeof shot !== 'object') {
          violations.push(`type:screenshots[${i}]`);
          continue;
        }
        const obj = shot as Record<string, unknown>;
        for (const k of Object.keys(obj)) {
          if (!SHOT_ALLOWED_KEYS.has(k)) violations.push(`disallowed:screenshots[${i}].${k}`);
        }
        if (typeof obj.id !== 'string' || obj.id.length < 1 || obj.id.length > 128) {
          violations.push(`invalid:screenshots[${i}].id`);
        }
        if (typeof obj.dataUrl !== 'string' || obj.dataUrl.length > 700000) {
          violations.push(`invalid:screenshots[${i}].dataUrl(len)`);
        } else {
          const u = obj.dataUrl;
          const okLocal = u.startsWith('/') && !u.startsWith('//') && !u.includes('..');
          const okHttp = SAFE_HTTP_REGEX.test(u) && !/\s/.test(u);
          const okData = SAFE_DATA_IMG_REGEX.test(u);
          if (!okLocal && !okHttp && !okData) {
            violations.push(`pattern:screenshots[${i}].dataUrl`);
          }
        }
        if ('label' in obj && (typeof obj.label !== 'string' || obj.label.length > 60)) {
          violations.push(`invalid:screenshots[${i}].label`);
        }
        if ('caption' in obj && (typeof obj.caption !== 'string' || obj.caption.length > 300)) {
          violations.push(`invalid:screenshots[${i}].caption`);
        }
        if ('layout' in obj && !VALID_SHOT_LAYOUTS.has(String(obj.layout))) {
          violations.push(`enum:screenshots[${i}].layout(${String(obj.layout)})`);
        }
      }
    }
  }

  if (collectionName === 'apps') {
    checkStr('publishPlatform', 0, 80, false);
    checkStr('aiStudioAccount', 0, 120, false);
    checkStr('githubAccount', 0, 120, false);
    checkStr('vercelAccount', 0, 120, false);
    checkStr('firebaseAccount', 0, 120, false);
    checkStr('googleAccount', 0, 120, false);
    checkStr('phoneNumber', 0, 40, false);
    checkStr('githubRepo', 0, 160, false);
    checkStr('vercelProject', 0, 160, false);
    checkStr('firebaseProjectId', 0, 128, false);
    checkStr('architectureNote', 0, 4000, false);
    checkStr('safetyOrCheckNote', 0, 500, false);
    if (typeof payload.isPublished !== 'boolean') {
      violations.push('type:isPublished(expected boolean)');
    }
  }

  return violations;
}

export function buildSyncEnvironmentSnapshot(user: User | null): SyncEnvironmentSnapshot {
  const hosting = detectHostingEnvironment();
  return {
    email: user?.email ?? null,
    uid: user?.uid ?? null,
    emailVerified: Boolean(user?.emailVerified),
    isAdmin: isAdminUser(user),
    origin: hosting.origin,
    hostname: hosting.hostname,
    environmentLabel: hosting.environmentLabel,
    isPotentiallyStaleHost: hosting.isPotentiallyStaleHost,
    projectId: FIREBASE_PROJECT_ID,
    databaseId: FIRESTORE_DATABASE_ID,
    clientBuildTag: CLIENT_BUILD_TAG,
    checkedAt: new Date().toISOString(),
  };
}

async function inspectIdTokenClaims(user: User): Promise<TokenClaimSnapshot> {
  try {
    const result = await user.getIdTokenResult(true);
    return {
      claimEmail: typeof result.claims.email === 'string' ? result.claims.email : null,
      claimEmailVerified:
        typeof result.claims.email_verified === 'boolean'
          ? result.claims.email_verified
          : null,
      refreshed: true,
      authTime: result.authTime || null,
      error: null,
    };
  } catch (refreshErr) {
    const refreshMsg = refreshErr instanceof Error ? refreshErr.message : String(refreshErr);
    try {
      const cached = await user.getIdTokenResult(false);
      return {
        claimEmail: typeof cached.claims.email === 'string' ? cached.claims.email : null,
        claimEmailVerified:
          typeof cached.claims.email_verified === 'boolean'
            ? cached.claims.email_verified
            : null,
        refreshed: false,
        authTime: cached.authTime || null,
        error: `토큰 강제 갱신 실패 (캐시 사용): ${refreshMsg}`,
      };
    } catch (cacheErr) {
      return {
        claimEmail: null,
        claimEmailVerified: null,
        refreshed: false,
        authTime: null,
        error: cacheErr instanceof Error ? cacheErr.message : refreshMsg,
      };
    }
  }
}

function isFirestoreTimestamp(val: unknown): val is Timestamp {
  return (
    val instanceof Timestamp ||
    Boolean(val && typeof val === 'object' && typeof (val as { toDate?: unknown }).toDate === 'function')
  );
}

function resolveDocMeta(
  existingDoc: Record<string, unknown> | undefined,
  fallbackUid: string
): { ownerUid: string; createdAt: unknown } {
  if (!existingDoc) {
    return { ownerUid: fallbackUid, createdAt: serverTimestamp() };
  }
  const ownerUid =
    typeof existingDoc.ownerUid === 'string' && existingDoc.ownerUid.trim().length > 0
      ? existingDoc.ownerUid
      : fallbackUid;
  const createdAt = isFirestoreTimestamp(existingDoc.createdAt)
    ? existingDoc.createdAt
    : serverTimestamp();
  return { ownerUid, createdAt };
}

interface DualWritePlan {
  cleanId: string;
  sourceProject?: ManagedProject;
  privatePayload?: Record<string, unknown>;
  showcaseAction: 'set' | 'delete' | 'none';
  showcasePayload?: Record<string, unknown>;
}

async function readCollectionStrict(
  refOrQuery: Query<DocumentData>
): Promise<{
  snapshot: QuerySnapshot<DocumentData> | null;
  status: CollectionReadStatus;
}> {
  try {
    const snap = await getDocsFromServer(refOrQuery);
    return {
      snapshot: snap,
      status: {
        source: 'server',
        count: snap.size,
        errorCode: null,
        errorMessage: null,
      },
    };
  } catch (serverErr) {
    const code = extractFirestoreErrorCode(serverErr);
    const msg = serverErr instanceof Error ? serverErr.message : String(serverErr);
    // NEVER mask permission-denied with a silent empty local cache read
    if (code === 'unavailable' || msg.toLowerCase().includes('offline')) {
      try {
        const cached = await getDocs(refOrQuery);
        return {
          snapshot: cached,
          status: {
            source: 'cache-fallback',
            count: cached.size,
            errorCode: code,
            errorMessage: msg,
          },
        };
      } catch {
        // fall through to explicit error status
      }
    }
    return {
      snapshot: null,
      status: {
        source: 'error',
        count: null,
        errorCode: code,
        errorMessage: msg,
      },
    };
  }
}

async function readDocStrict(ref: DocumentReference): Promise<{
  exists: boolean | null;
  data?: Record<string, unknown>;
  status: 'server' | 'error';
  errorCode: string | null;
  errorMessage: string | null;
}> {
  try {
    const snap = await getDocFromServer(ref);
    return {
      exists: snap.exists(),
      data: snap.exists() ? (snap.data() as Record<string, unknown>) : undefined,
      status: 'server',
      errorCode: null,
      errorMessage: null,
    };
  } catch (err) {
    return {
      exists: null,
      status: 'error',
      errorCode: extractFirestoreErrorCode(err),
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }
}

async function commitDualWrite(plan: DualWritePlan): Promise<void> {
  const appRef = doc(db, 'apps', plan.cleanId);
  const showcaseRef = doc(db, 'showcase', plan.cleanId);

  const batch = writeBatch(db);
  let opCount = 0;

  if (plan.privatePayload) {
    batch.set(appRef, plan.privatePayload);
    opCount += 1;
  }
  if (plan.showcaseAction === 'set' && plan.showcasePayload) {
    batch.set(showcaseRef, plan.showcasePayload);
    opCount += 1;
  } else if (plan.showcaseAction === 'delete') {
    batch.delete(showcaseRef);
    opCount += 1;
  }

  if (opCount === 0) return;

  try {
    await batch.commit();
  } catch (batchErr) {
    // If atomic batch fails (e.g., cross-collection existsAfter quirk when creating /apps & /showcase together),
    // write /apps first so exists(/apps/{id}) is satisfied before writing /showcase/{id}.
    if (plan.privatePayload && plan.showcaseAction !== 'none') {
      try {
        await setDoc(appRef, plan.privatePayload);
      } catch (appErr) {
        const msg = appErr instanceof Error ? appErr.message : String(appErr);
        throw new Error(`[apps/${plan.cleanId}] ${msg}`);
      }
      try {
        if (plan.showcaseAction === 'set' && plan.showcasePayload) {
          await setDoc(showcaseRef, plan.showcasePayload);
        } else if (plan.showcaseAction === 'delete') {
          await deleteDoc(showcaseRef);
        }
      } catch (showcaseErr) {
        const msg = showcaseErr instanceof Error ? showcaseErr.message : String(showcaseErr);
        throw new Error(`[showcase/${plan.cleanId}] ${msg}`);
      }
      return;
    }
    throw batchErr;
  }
}

function diagnoseSyncFailure(params: {
  cleanId: string;
  failedPath: string;
  rawMessage: string;
  errorCode: string;
  user: User;
  tokenClaims: TokenClaimSnapshot;
  schemaViolations: string[];
  appsRead: CollectionReadStatus;
  serverAppExists: boolean | null;
  serverAppData?: Record<string, unknown>;
  serverAppReadError?: string | null;
  serverShowcaseExists: boolean | null;
}): string {
  const {
    cleanId,
    failedPath,
    rawMessage,
    errorCode,
    user,
    tokenClaims,
    schemaViolations,
    appsRead,
    serverAppExists,
    serverAppData,
    serverAppReadError,
    serverShowcaseExists,
  } = params;

  if (errorCode === 'unavailable' || rawMessage.toLowerCase().includes('offline')) {
    return '네트워크 연결이 불안정하거나 Firestore 서버에 닿지 못했습니다. 연결 확인 후 다시 동기화를 눌러 주세요.';
  }

  if (!user.emailVerified || tokenClaims.claimEmailVerified === false) {
    return `ID 토큰의 이메일 인증 클레임(email_verified=${String(tokenClaims.claimEmailVerified)})이 true가 아니어서 Firestore 보안 규칙에서 차단되었습니다. 로그아웃 후 다시 로그인해 주세요.`;
  }

  if (
    !isAdminUser(user) ||
    (tokenClaims.claimEmail &&
      tokenClaims.claimEmail.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase())
  ) {
    return `ID 토큰 이메일(${tokenClaims.claimEmail || user.email || '알 수 없음'})이 최고 관리자(${ADMIN_EMAIL})와 일치하지 않아 쓰기 권한이 거부되었습니다.`;
  }

  if (schemaViolations.length > 0) {
    return `페이로드 스키마 사전 검증 위반이 발견되었습니다: ${schemaViolations.slice(0, 4).join(', ')}`;
  }

  if (appsRead.source === 'error' && appsRead.errorCode === 'permission-denied') {
    return `최고 관리자(${ADMIN_EMAIL}) 토큰은 정상이지만 서버에서 /apps 목록 조회(list) 자체가 거부되었습니다. 대상 DB(${FIRESTORE_DATABASE_ID})에 최신 보안 규칙이 배포되었는지 확인해 주세요.`;
  }

  if (failedPath.startsWith('apps/') && serverAppExists === null && serverAppReadError) {
    return `/apps/${cleanId} 단건 조회(get)도 거부되었습니다(${serverAppReadError}). 대상 DB(${FIRESTORE_DATABASE_ID})의 보안 규칙 적용 상태나 재배포 여부를 확인해 주세요.`;
  }

  if (failedPath.startsWith('apps/') && serverAppExists && serverAppData) {
    const existingOwner =
      typeof serverAppData.ownerUid === 'string' ? serverAppData.ownerUid.trim() : '';
    if (existingOwner && existingOwner !== user.uid) {
      return `서버의 /apps/${cleanId} 문서 ownerUid(${existingOwner})가 현재 로그인 UID(${user.uid})와 달라 업데이트가 거부되었습니다.`;
    }
    return `서버에 /apps/${cleanId} 문서가 이미 존재하며 createdAt 또는 허용 필드 스키마 불일치로 업데이트 규칙에서 거부되었습니다.`;
  }

  if (failedPath.startsWith('showcase/') && serverShowcaseExists && serverAppExists === false) {
    return `/apps/${cleanId} 문서가 서버에 없어 /showcase/${cleanId} 연계 규칙(exists)에 의해 거부되었습니다.`;
  }

  if (failedPath.startsWith('apps/') && serverAppExists === false) {
    return `ID 토큰 클레임(${tokenClaims.claimEmail || ADMIN_EMAIL}, verified=${String(tokenClaims.claimEmailVerified)})과 스키마 사전 검증은 모두 통과했지만 서버가 ${failedPath} 생성(create)을 거부했습니다. 대상 DB(${FIRESTORE_DATABASE_ID})의 실제 배포 규칙과 로컬 규칙 일치 여부를 확인해 주세요.`;
  }

  return `Firestore 보안 규칙이 ${failedPath} 쓰기 요청을 거부했습니다. ID 토큰 클레임·스키마·최신 규칙 배포 상태를 함께 확인해 주세요.`;
}

let inFlightSyncPromise: Promise<SyncReport> | null = null;
let inFlightSyncUid: string | null = null;

/**
 * Safely merges localStorage('family_maker_book_projects_v2') and INITIAL_PROJECTS into Firestore
 * using an atomic writeBatch without EVER deleting or overwriting existing Junior Builder apps or screenshots.
 * Deduplicates concurrent invocations per user UID so parallel calls never race on create vs update.
 */
export async function syncAndRecoverAppsOnLogin(user: User): Promise<SyncReport> {
  if (inFlightSyncPromise && inFlightSyncUid === user.uid) {
    return inFlightSyncPromise;
  }

  const runPromise = runSyncAndRecoverAppsInternal(user).finally(() => {
    if (inFlightSyncUid === user.uid) {
      inFlightSyncPromise = null;
      inFlightSyncUid = null;
    }
  });

  inFlightSyncUid = user.uid;
  inFlightSyncPromise = runPromise;
  return runPromise;
}

async function runSyncAndRecoverAppsInternal(user: User): Promise<SyncReport> {
  const env = buildSyncEnvironmentSnapshot(user);
  const tokenClaims = await inspectIdTokenClaims(user);

  const emptyPreflight: SyncPreflightDiagnostics = {
    tokenClaims,
    appsRead: { source: 'error', count: null, errorCode: null, errorMessage: null },
    showcaseRead: { source: 'error', count: null, errorCode: null, errorMessage: null },
    schemaPreflight: { checkedCount: 0, failedCount: 0, issues: [] },
  };

  if (!isAdminUser(user)) {
    return {
      recoveredFromLocal: 0,
      seededDefaults: 0,
      patchedMetadata: 0,
      errors: [],
      errorDetails: [],
      environment: env,
      preflight: emptyPreflight,
    };
  }

  // Strict server reads: do NOT silently swallow permission-denied into an empty local cache
  const [appsReadResult, showcaseReadResult] = await Promise.all([
    readCollectionStrict(collection(db, 'apps')),
    readCollectionStrict(collection(db, 'showcase')),
  ]);

  const preflight: SyncPreflightDiagnostics = {
    tokenClaims,
    appsRead: appsReadResult.status,
    showcaseRead: showcaseReadResult.status,
    schemaPreflight: { checkedCount: 0, failedCount: 0, issues: [] },
  };

  const errors: string[] = [];
  const errorDetails: SyncErrorDetail[] = [];

  if (!appsReadResult.snapshot) {
    const rawMsg = appsReadResult.status.errorMessage || 'Missing or insufficient permissions.';
    const errorCode = appsReadResult.status.errorCode || 'permission-denied';
    const probableCause = diagnoseSyncFailure({
      cleanId: 'apps',
      failedPath: 'apps',
      rawMessage: rawMsg,
      errorCode,
      user,
      tokenClaims,
      schemaViolations: [],
      appsRead: appsReadResult.status,
      serverAppExists: null,
      serverShowcaseExists: null,
    });
    errors.push(`list/apps: ${rawMsg}`);
    errorDetails.push({
      appId: 'apps',
      stage: 'list',
      label: 'list/apps',
      path: 'apps',
      operationType: OperationType.LIST,
      errorCode,
      rawMessage: rawMsg,
      probableCause,
      serverDocExists: null,
      serverReadStatus: 'error',
    });
    return {
      recoveredFromLocal: 0,
      seededDefaults: 0,
      patchedMetadata: 0,
      errors,
      errorDetails,
      environment: env,
      preflight,
    };
  }

  const existingAppsMap = new Map<string, Record<string, unknown>>();
  for (const d of appsReadResult.snapshot.docs) {
    existingAppsMap.set(d.id, d.data() as Record<string, unknown>);
  }

  const existingShowcaseMap = new Map<string, Record<string, unknown>>();
  if (showcaseReadResult.snapshot) {
    for (const d of showcaseReadResult.snapshot.docs) {
      existingShowcaseMap.set(d.id, d.data() as Record<string, unknown>);
    }
  } else {
    const rawMsg = showcaseReadResult.status.errorMessage || 'Missing or insufficient permissions.';
    const errorCode = showcaseReadResult.status.errorCode || 'unknown';
    errors.push(`list/showcase: ${rawMsg}`);
    errorDetails.push({
      appId: 'showcase',
      stage: 'list',
      label: 'list/showcase',
      path: 'showcase',
      operationType: OperationType.LIST,
      errorCode,
      rawMessage: rawMsg,
      probableCause: `공개 전시관(/showcase) 목록 조회가 실패했습니다 (${rawMsg}).`,
      serverDocExists: null,
      serverReadStatus: 'error',
    });
  }

  const localRecovered = readRecoveryLocalProjects();
  const writtenAppIds = new Set<string>();
  let recoveredFromLocal = 0;
  let seededDefaults = 0;
  let patchedMetadata = 0;

  // Helper to validate payload preflight, commit across /apps & /showcase, and accurately diagnose failures
  const commitProjectPlan = async (
    stage: SyncStage,
    label: string,
    plan: DualWritePlan
  ): Promise<boolean> => {
    const violations: string[] = [];
    if (plan.privatePayload) {
      preflight.schemaPreflight.checkedCount += 1;
      const privViol = validatePayloadAgainstRules('apps', plan.cleanId, plan.privatePayload);
      if (privViol.length > 0) {
        preflight.schemaPreflight.failedCount += 1;
        preflight.schemaPreflight.issues.push({
          appId: plan.cleanId,
          collection: 'apps',
          violations: privViol,
        });
        violations.push(...privViol.map((v) => `apps:${v}`));
      }
    }
    if (plan.showcaseAction === 'set' && plan.showcasePayload) {
      preflight.schemaPreflight.checkedCount += 1;
      const pubViol = validatePayloadAgainstRules('showcase', plan.cleanId, plan.showcasePayload);
      if (pubViol.length > 0) {
        preflight.schemaPreflight.failedCount += 1;
        preflight.schemaPreflight.issues.push({
          appId: plan.cleanId,
          collection: 'showcase',
          violations: pubViol,
        });
        violations.push(...pubViol.map((v) => `showcase:${v}`));
      }
    }

    try {
      await commitDualWrite(plan);
      return true;
    } catch (firstErr) {
      let finalErr: unknown = firstErr;

      // Re-inspect server documents STRICTLY (never mask permission-denied as serverExists=false)
      const [freshAppRead, freshShowcaseRead] = await Promise.all([
        readDocStrict(doc(db, 'apps', plan.cleanId)),
        readDocStrict(doc(db, 'showcase', plan.cleanId)),
      ]);

      const serverAppExists = freshAppRead.exists;
      const serverAppData = freshAppRead.data;
      const serverShowcaseExists = freshShowcaseRead.exists;

      if (plan.sourceProject && (serverAppExists === true || serverShowcaseExists === true)) {
        const syncedAtRetry = serverTimestamp();
        const retryAppsMeta = resolveDocMeta(serverAppData, user.uid);
        const retryShowcaseMeta = resolveDocMeta(freshShowcaseRead.data, user.uid);
        const retryPlan: DualWritePlan = {
          cleanId: plan.cleanId,
          sourceProject: plan.sourceProject,
          privatePayload: plan.privatePayload
            ? toPrivateAppPayload(
                plan.sourceProject,
                retryAppsMeta.ownerUid,
                retryAppsMeta.createdAt,
                syncedAtRetry
              )
            : undefined,
          showcaseAction: plan.showcaseAction,
          showcasePayload:
            plan.showcaseAction === 'set'
              ? toShowcasePayload(
                  plan.sourceProject,
                  retryShowcaseMeta.ownerUid,
                  retryShowcaseMeta.createdAt,
                  syncedAtRetry
                )
              : undefined,
        };

        try {
          await commitDualWrite(retryPlan);
          if (serverAppData) existingAppsMap.set(plan.cleanId, serverAppData);
          if (freshShowcaseRead.data) existingShowcaseMap.set(plan.cleanId, freshShowcaseRead.data);
          return true;
        } catch (retryErr) {
          finalErr = retryErr;
        }
      }

      const rawMsg = finalErr instanceof Error ? finalErr.message : String(finalErr);
      const pathMatch = rawMsg.match(/^\[(apps|showcase)\/([^\]]+)\]\s*(.*)$/);
      const failedPath = pathMatch
        ? `${pathMatch[1]}/${pathMatch[2]}`
        : plan.privatePayload
          ? `apps/${plan.cleanId}`
          : `showcase/${plan.cleanId}`;
      const cleanRawMsg = pathMatch ? pathMatch[3] : rawMsg;
      const errorCode = extractFirestoreErrorCode(finalErr);
      const isShowcasePath = failedPath.startsWith('showcase/');
      const probableCause = diagnoseSyncFailure({
        cleanId: plan.cleanId,
        failedPath,
        rawMessage: cleanRawMsg,
        errorCode,
        user,
        tokenClaims,
        schemaViolations: violations,
        appsRead: appsReadResult.status,
        serverAppExists,
        serverAppData,
        serverAppReadError: freshAppRead.errorMessage,
        serverShowcaseExists,
      });

      console.error(`Firestore sync error (${label}):`, rawMsg);
      errors.push(`${label}: ${rawMsg}`);
      errorDetails.push({
        appId: plan.cleanId,
        stage,
        label,
        path: failedPath,
        operationType:
          (isShowcasePath ? serverShowcaseExists : serverAppExists) === true
            ? OperationType.UPDATE
            : OperationType.CREATE,
        errorCode,
        rawMessage: cleanRawMsg,
        probableCause,
        serverDocExists: isShowcasePath ? serverShowcaseExists : serverAppExists,
        serverReadStatus: isShowcasePath ? freshShowcaseRead.status : freshAppRead.status,
        schemaViolations: violations.length > 0 ? violations : undefined,
      });
      return false;
    }
  };

  // 1. Recover any projects from localStorage that are missing in Firestore /apps
  for (const localProj of localRecovered) {
    const cleanId = sanitizeProjectId(localProj.id);
    if (!existingAppsMap.has(cleanId) && !writtenAppIds.has(cleanId)) {
      const defMatch = INITIAL_PROJECTS.find((p) => sanitizeProjectId(p.id) === cleanId);
      const mergedLocal: ManagedProject =
        cleanId === 'price-tracker'
          ? {
              ...localProj,
              publishPlatform: localProj.publishPlatform || 'AI Studio',
              aiStudioAccount:
                localProj.aiStudioAccount || localProj.googleAccount || 'paris11741@gmail.com',
              googleAccount:
                localProj.googleAccount === 'paris11741@gmail.com' ? '' : localProj.googleAccount,
              isPublished: true,
              linkNote: defMatch?.linkNote || '실사용 중이라 배포 주소는 비공개입니다',
              safetyOrCheckNote: defMatch?.safetyOrCheckNote || localProj.safetyOrCheckNote,
              screenshots:
                localProj.screenshots.length > 0
                  ? localProj.screenshots
                  : defMatch?.screenshots || [],
            }
          : cleanId === 'sol-daye-study'
            ? {
                ...localProj,
                isPublished: true,
                linkNote: defMatch?.linkNote || '실사용 중이라 배포 주소는 비공개입니다',
                safetyOrCheckNote: defMatch?.safetyOrCheckNote || localProj.safetyOrCheckNote,
              }
            : cleanId === 'family-maker-book' &&
                (localProj.screenshots.length === 0 ||
                  localProj.screenshots.every((s) => s.dataUrl === '/og-cover.jpg'))
              ? {
                  ...localProj,
                  screenshots: defMatch?.screenshots || localProj.screenshots,
                }
              : localProj;

      const appsMeta = resolveDocMeta(undefined, user.uid);
      const existingShowcaseDoc = existingShowcaseMap.get(cleanId);
      const showcaseMeta = resolveDocMeta(existingShowcaseDoc, user.uid);
      const syncedAtVal = serverTimestamp();

      const ok = await commitProjectPlan('local', `local/${cleanId}`, {
        cleanId,
        sourceProject: mergedLocal,
        privatePayload: toPrivateAppPayload(
          mergedLocal,
          appsMeta.ownerUid,
          appsMeta.createdAt,
          syncedAtVal
        ),
        showcaseAction:
          mergedLocal.isPublished !== false
            ? 'set'
            : existingShowcaseDoc
              ? 'delete'
              : 'none',
        showcasePayload:
          mergedLocal.isPublished !== false
            ? toShowcasePayload(
                mergedLocal,
                showcaseMeta.ownerUid,
                showcaseMeta.createdAt,
                syncedAtVal
              )
            : undefined,
      });

      if (ok) {
        writtenAppIds.add(cleanId);
        recoveredFromLocal += 1;
      }
    }
  }

  // 2. Seed any missing default projects (including my-score-snu, family-maker-book, jinan-fresh)
  for (const defProj of INITIAL_PROJECTS) {
    const cleanId = sanitizeProjectId(defProj.id);
    if (writtenAppIds.has(cleanId)) continue;

    const existingRaw = existingAppsMap.get(cleanId);
    const existingShowcaseDoc = existingShowcaseMap.get(cleanId);

    if (!existingRaw) {
      const appsMeta = resolveDocMeta(undefined, user.uid);
      const showcaseMeta = resolveDocMeta(existingShowcaseDoc, user.uid);
      const syncedAtVal = serverTimestamp();

      const ok = await commitProjectPlan('seed', `seed/${cleanId}`, {
        cleanId,
        sourceProject: defProj,
        privatePayload: toPrivateAppPayload(defProj, appsMeta.ownerUid, appsMeta.createdAt, syncedAtVal),
        showcaseAction: defProj.isPublished
          ? 'set'
          : existingShowcaseDoc
            ? 'delete'
            : 'none',
        showcasePayload: defProj.isPublished
          ? toShowcasePayload(defProj, showcaseMeta.ownerUid, showcaseMeta.createdAt, syncedAtVal)
          : undefined,
      });

      if (ok) {
        writtenAppIds.add(cleanId);
        seededDefaults += 1;
      }
      continue;
    }

    // 3. Non-destructive metadata patch for separated platform accounts & J-/S- numbering migration (never overwrite screenshots)
    if (
      cleanId === 'sol-daye-study' ||
      cleanId === 'zami-research' ||
      cleanId === 'omona-routine' ||
      cleanId === 'my-score-snu' ||
      cleanId === 'price-tracker' ||
      cleanId === 'k-pyramid' ||
      cleanId === 'pdf-to-jpg' ||
      cleanId === 'wrong-way' ||
      cleanId === 'mini-motorways' ||
      cleanId === 'family-maker-book' ||
      cleanId === 'jinan-fresh' ||
      cleanId === 'filter-note' ||
      cleanId === 'flash-edge' ||
      cleanId === 'pos-remote-touch' ||
      cleanId === 'quota-relay' ||
      cleanId === 'gogissalon-jeonju' ||
      cleanId === 'gogimill-junghwasan' ||
      cleanId === 'moko-charge' ||
      cleanId === 'cool-trade'
    ) {
      const normalized = normalizeManagedProject(existingRaw, cleanId);
      const rawShots = normalizeScreenshots(existingRaw.screenshots);
      const hasLegacyPngAsset = Array.isArray(existingRaw.screenshots)
        ? existingRaw.screenshots.some(
            (s) =>
              Boolean(s && typeof s === 'object') &&
              typeof (s as { dataUrl?: unknown }).dataUrl === 'string' &&
              (s as { dataUrl: string }).dataUrl.trim().startsWith('/assets/aistudio/') &&
              (s as { dataUrl: string }).dataUrl.trim().endsWith('.png')
          )
        : false;
      const hasPlaceholderOnly =
        cleanId === 'family-maker-book' &&
        (rawShots.length === 0 || rawShots.every((s) => s.dataUrl === '/og-cover.jpg'));

      let nextPatched: ManagedProject = {
        ...normalized,
        screenshots:
          hasPlaceholderOnly || normalized.screenshots.length === 0
            ? defProj.screenshots
            : normalized.screenshots,
      };
      let needsAppPatch = hasPlaceholderOnly || normalized.screenshots.length === 0 || hasLegacyPngAsset;
      let needsShowcasePatch = hasLegacyPngAsset;

      const isLegacyNumber = /^\d{1,3}$/.test(normalized.number.trim());
      const showcaseNumberRaw =
        existingShowcaseDoc && typeof existingShowcaseDoc.number === 'string'
          ? existingShowcaseDoc.number.trim()
          : '';
      const showcaseHasLegacyNumber = /^\d{1,3}$/.test(showcaseNumberRaw);

      if (isLegacyNumber && normalized.number.trim() !== defProj.number) {
        nextPatched = { ...nextPatched, number: defProj.number };
        needsAppPatch = true;
        needsShowcasePatch = true;
      } else if (showcaseHasLegacyNumber) {
        needsShowcasePatch = true;
      }

      if (cleanId === 'sol-daye-study') {
        const showcaseStillHasLink = Boolean(
          existingShowcaseDoc &&
            typeof existingShowcaseDoc.link === 'string' &&
            existingShowcaseDoc.link.trim().length > 0
        );
        if (
          !normalized.link ||
          normalized.publishPlatform !== 'Vercel' ||
          !normalized.vercelAccount ||
          normalized.googleAccount === 'jjong1982@gmail.com' ||
          normalized.vercelProject !== 'sol-daye-study-app' ||
          !normalized.architectureNote.includes('sol-daye-study-app.vercel.app') ||
          normalized.isPublished !== true ||
          normalized.linkNote !== defProj.linkNote ||
          showcaseStillHasLink
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            status: defProj.status,
            publishPlatform: 'Vercel',
            vercelAccount: normalized.vercelAccount || 'jjong1982@gmail.com',
            googleAccount:
              normalized.googleAccount === 'jjong1982@gmail.com' ? '' : normalized.googleAccount,
            vercelProject: normalized.vercelProject || 'sol-daye-study-app',
            tools: normalized.tools.includes('Vercel')
              ? normalized.tools
              : [...normalized.tools, 'Vercel'],
            architectureNote: defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
            isPublished: true,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'zami-research') {
        if (
          !normalized.link ||
          normalized.publishPlatform !== 'Vercel' ||
          !normalized.vercelAccount ||
          normalized.googleAccount === 'jjong1982@gmail.com'
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            pendingUrl: '',
            linkNote: defProj.linkNote,
            status: defProj.status,
            publishPlatform: 'Vercel',
            vercelAccount: normalized.vercelAccount || 'jjong1982@gmail.com',
            googleAccount:
              normalized.googleAccount === 'jjong1982@gmail.com' ? '' : normalized.googleAccount,
            vercelProject: normalized.vercelProject || 'family-life-ai-app-v261019',
            architectureNote: normalized.architectureNote.includes('jjong1982@gmail.com')
              ? normalized.architectureNote
              : defProj.architectureNote,
          };
          needsAppPatch = true;
        }
      } else if (cleanId === 'price-tracker') {
        const showcaseStillHasLink = Boolean(
          existingShowcaseDoc &&
            typeof existingShowcaseDoc.link === 'string' &&
            existingShowcaseDoc.link.trim().length > 0
        );
        if (
          !normalized.link ||
          normalized.publishPlatform !== 'AI Studio' ||
          !normalized.aiStudioAccount ||
          normalized.googleAccount === 'paris11741@gmail.com' ||
          normalized.isPublished !== true ||
          normalized.linkNote !== defProj.linkNote ||
          !normalized.safetyOrCheckNote.includes('배포 주소만 비공개') ||
          showcaseStillHasLink
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            status: defProj.status,
            publishPlatform: normalized.publishPlatform || 'AI Studio',
            aiStudioAccount: normalized.aiStudioAccount || 'paris11741@gmail.com',
            googleAccount:
              normalized.googleAccount === 'paris11741@gmail.com' ? '' : normalized.googleAccount,
            architectureNote: normalized.architectureNote.includes('dayemall.ai.studio')
              ? normalized.architectureNote
              : defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
            isPublished: true,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'k-pyramid') {
        if (
          normalized.builder !== '주니어 빌더 (Junior Builder)' ||
          normalized.creator !== 'junior' ||
          !normalized.architectureNote.includes('주니어 빌더 제작')
        ) {
          nextPatched = {
            ...nextPatched,
            builder: '주니어 빌더 (Junior Builder)',
            creator: 'junior',
            status: defProj.status,
            architectureNote: defProj.architectureNote,
          };
          needsAppPatch = true;
        }
      } else if (cleanId === 'pdf-to-jpg') {
        if (!normalized.architectureNote.includes('Codex')) {
          nextPatched = {
            ...nextPatched,
            architectureNote: defProj.architectureNote,
          };
          needsAppPatch = true;
        }
      } else if (cleanId === 'family-maker-book') {
        if (
          normalized.publishPlatform !== 'Vercel' ||
          normalized.aiStudioAccount !== 'parksuna278@gmail.com' ||
          normalized.githubAccount !== 'jjong1982@gmail.com' ||
          normalized.vercelAccount !== 'jjong1982@gmail.com' ||
          normalized.vercelProject !== 'family-maker-book' ||
          normalized.link !== defProj.link ||
          normalized.googleAccount === 'paris11741@gmail.com' ||
          !normalized.architectureNote.includes('GitHub · Vercel 계정: jjong1982@gmail.com') ||
          !normalized.tools.includes('Vercel')
        ) {
          nextPatched = {
            ...nextPatched,
            status: defProj.status,
            publishPlatform: 'Vercel',
            link: defProj.link,
            aiStudioAccount: 'parksuna278@gmail.com',
            githubAccount: 'jjong1982@gmail.com',
            vercelAccount: 'jjong1982@gmail.com',
            firebaseAccount: 'parksuna278@gmail.com',
            googleAccount:
              normalized.googleAccount === 'paris11741@gmail.com' ? '' : normalized.googleAccount,
            githubRepo: normalized.githubRepo || 'family-maker-book',
            vercelProject: 'family-maker-book',
            firebaseProjectId:
              !normalized.firebaseProjectId ||
              normalized.firebaseProjectId === 'independent-battery-tsmzh'
                ? defProj.firebaseProjectId
                : normalized.firebaseProjectId,
            tools: normalized.tools.includes('Vercel')
              ? normalized.tools
              : [...normalized.tools, 'Vercel'],
            architectureNote: defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
        }
      } else if (cleanId === 'jinan-fresh') {
        if (
          !normalized.link ||
          normalized.publishPlatform !== 'AI Studio' ||
          !normalized.aiStudioAccount ||
          normalized.googleAccount === 'songjung1011201@gmail.com'
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            publishPlatform: normalized.publishPlatform || 'AI Studio',
            aiStudioAccount: normalized.aiStudioAccount || 'songjung1011201@gmail.com',
            googleAccount:
              normalized.googleAccount === 'songjung1011201@gmail.com'
                ? ''
                : normalized.googleAccount,
            architectureNote: normalized.architectureNote || defProj.architectureNote,
          };
          needsAppPatch = true;
        }
      } else if (cleanId === 'filter-note') {
        if (
          normalized.aiStudioAccount !== 'parksuna278@gmail.com' ||
          normalized.githubAccount !== 'parksuna278@gmail.com' ||
          normalized.vercelAccount !== 'jjong1982@gmail.com' ||
          normalized.githubRepo === 'parksuna278@gmail.com' ||
          normalized.googleAccount === 'jjong1982@gmail.com' ||
          !normalized.summary.includes('실물 필터 게이지') ||
          !normalized.architectureNote.includes('GitHub 계정: parksuna278@gmail.com')
        ) {
          nextPatched = {
            ...nextPatched,
            name: defProj.name,
            type: defProj.type,
            publishPlatform: 'Vercel',
            aiStudioAccount: 'parksuna278@gmail.com',
            githubAccount: 'parksuna278@gmail.com',
            vercelAccount: 'jjong1982@gmail.com',
            googleAccount:
              normalized.googleAccount === 'jjong1982@gmail.com' ? '' : normalized.googleAccount,
            githubRepo:
              normalized.githubRepo === 'parksuna278@gmail.com' ? '' : normalized.githubRepo,
            vercelProject: normalized.vercelProject || 'puretrack-filter-manager',
            visualCaption: defProj.visualCaption,
            summary: defProj.summary,
            purpose: defProj.purpose,
            highlights: defProj.highlights,
            tags: defProj.tags,
            architectureNote: defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
        }
      } else if (cleanId === 'flash-edge') {
        const hasLegacyFlashShots = normalized.screenshots.some(
          (s) =>
            s.dataUrl.includes('/assets/aistudio/flash_edge_') &&
            !s.dataUrl.includes('flash_edge_v2_')
        );
        const needsContentV2 =
          !normalized.summary.includes('리듬에 맞춰 베어내는') ||
          !normalized.architectureNote.includes('3개 세계') ||
          hasLegacyFlashShots;
        if (
          normalized.aiStudioAccount !== 'kimhagyeong2@gmail.com' ||
          normalized.builder !== '주니어 빌더 (Junior Builder)' ||
          normalized.creator !== 'junior' ||
          needsContentV2
        ) {
          nextPatched = {
            ...nextPatched,
            type: defProj.type,
            builder: '주니어 빌더 (Junior Builder)',
            creator: 'junior',
            publishPlatform: normalized.publishPlatform || 'AI Studio',
            aiStudioAccount: normalized.aiStudioAccount || 'kimhagyeong2@gmail.com',
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            visualCaption: defProj.visualCaption,
            summary: defProj.summary,
            purpose: defProj.purpose,
            highlights: defProj.highlights,
            tags: defProj.tags,
            updatedAt: defProj.updatedAt,
            architectureNote: defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
            screenshots:
              hasLegacyFlashShots || normalized.screenshots.length === 0
                ? defProj.screenshots
                : normalized.screenshots,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'pos-remote-touch') {
        const showcaseStillHasLink = Boolean(
          existingShowcaseDoc &&
            typeof existingShowcaseDoc.link === 'string' &&
            existingShowcaseDoc.link.trim().length > 0
        );
        if (
          !normalized.link ||
          normalized.aiStudioAccount !== 'yoon19980903@gmail.com' ||
          normalized.firebaseAccount !== 'yoon19980903@gmail.com' ||
          normalized.publishPlatform !== 'AI Studio' ||
          normalized.linkNote !== defProj.linkNote ||
          showcaseStillHasLink
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            publishPlatform: normalized.publishPlatform || 'AI Studio',
            aiStudioAccount: normalized.aiStudioAccount || 'yoon19980903@gmail.com',
            firebaseAccount: normalized.firebaseAccount || 'yoon19980903@gmail.com',
            architectureNote: normalized.architectureNote || defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'quota-relay') {
        const showcaseStillHasLink = Boolean(
          existingShowcaseDoc &&
            typeof existingShowcaseDoc.link === 'string' &&
            existingShowcaseDoc.link.trim().length > 0
        );
        if (
          !normalized.link ||
          normalized.aiStudioAccount !== 'parksuna278@gmail.com' ||
          normalized.firebaseAccount !== 'parksuna278@gmail.com' ||
          normalized.publishPlatform !== 'AI Studio' ||
          normalized.linkNote !== defProj.linkNote ||
          showcaseStillHasLink
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            publishPlatform: normalized.publishPlatform || 'AI Studio',
            aiStudioAccount: normalized.aiStudioAccount || 'parksuna278@gmail.com',
            firebaseAccount: normalized.firebaseAccount || 'parksuna278@gmail.com',
            architectureNote: normalized.architectureNote || defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'gogissalon-jeonju') {
        if (
          !normalized.link ||
          normalized.publishPlatform !== 'Vercel' ||
          normalized.aiStudioAccount !== 'paris11741@gmail.com' ||
          normalized.githubAccount !== 'jjong1982@gmail.com' ||
          normalized.vercelAccount !== 'jjong1982@gmail.com' ||
          normalized.firebaseAccount !== 'jjong1982@gmail.com'
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            publishPlatform: normalized.publishPlatform || 'Vercel',
            aiStudioAccount: normalized.aiStudioAccount || 'paris11741@gmail.com',
            githubAccount: normalized.githubAccount || 'jjong1982@gmail.com',
            vercelAccount: normalized.vercelAccount || 'jjong1982@gmail.com',
            firebaseAccount: normalized.firebaseAccount || 'jjong1982@gmail.com',
            vercelProject: normalized.vercelProject || 'gogissalon-jeonju',
            architectureNote: normalized.architectureNote || defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'gogimill-junghwasan') {
        if (
          !normalized.link ||
          normalized.publishPlatform !== 'Vercel' ||
          normalized.aiStudioAccount !== 'songjung1011201@gmail.com' ||
          normalized.firebaseAccount !== 'songjung1011201@gmail.com' ||
          normalized.githubAccount !== 'jjong1982@gmail.com' ||
          normalized.vercelAccount !== 'jjong1982@gmail.com' ||
          normalized.googleAccount !== 'jjong1982@gmail.com'
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            publishPlatform: normalized.publishPlatform || 'Vercel',
            aiStudioAccount: normalized.aiStudioAccount || 'songjung1011201@gmail.com',
            firebaseAccount: normalized.firebaseAccount || 'songjung1011201@gmail.com',
            githubAccount: normalized.githubAccount || 'jjong1982@gmail.com',
            vercelAccount: normalized.vercelAccount || 'jjong1982@gmail.com',
            googleAccount: normalized.googleAccount || 'jjong1982@gmail.com',
            vercelProject: normalized.vercelProject || 'gogimill-junghwasan-pwa',
            architectureNote: normalized.architectureNote || defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'moko-charge') {
        const hasV2Shots = normalized.screenshots.some((s) =>
          s.dataUrl.includes('moko_charge_v2_')
        );
        if (!hasV2Shots || !normalized.summary.includes('인형뽑기')) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            visualCaption: defProj.visualCaption,
            summary: defProj.summary,
            purpose: defProj.purpose,
            highlights: defProj.highlights,
            tags: defProj.tags,
            updatedAt: defProj.updatedAt,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
            screenshots: defProj.screenshots,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      } else if (cleanId === 'cool-trade') {
        const showcaseMissingLink = Boolean(
          existingShowcaseDoc &&
            (typeof existingShowcaseDoc.link !== 'string' || !existingShowcaseDoc.link.trim())
        );
        if (
          !normalized.link ||
          normalized.status !== defProj.status ||
          normalized.linkNote !== defProj.linkNote ||
          !normalized.architectureNote.includes('cooldeal-game.ai.studio') ||
          showcaseMissingLink
        ) {
          nextPatched = {
            ...nextPatched,
            link: normalized.link || defProj.link,
            linkNote: defProj.linkNote,
            status: defProj.status,
            architectureNote: defProj.architectureNote,
            safetyOrCheckNote: defProj.safetyOrCheckNote,
          };
          needsAppPatch = true;
          needsShowcasePatch = true;
        }
      }

      const needsShowcaseCreate = nextPatched.isPublished !== false && !existingShowcaseDoc;
      const needsShowcaseDelete = nextPatched.isPublished === false && Boolean(existingShowcaseDoc);

      if (needsAppPatch || needsShowcasePatch || needsShowcaseCreate || needsShowcaseDelete) {
        const appsMeta = resolveDocMeta(existingRaw, user.uid);
        const showcaseMeta = resolveDocMeta(existingShowcaseDoc, user.uid);
        const syncedAtVal = serverTimestamp();

        const ok = await commitProjectPlan('patch', `patch/${cleanId}`, {
          cleanId,
          sourceProject: nextPatched,
          privatePayload: needsAppPatch
            ? toPrivateAppPayload(nextPatched, appsMeta.ownerUid, appsMeta.createdAt, syncedAtVal)
            : undefined,
          showcaseAction:
            nextPatched.isPublished !== false
              ? 'set'
              : existingShowcaseDoc
                ? 'delete'
                : 'none',
          showcasePayload:
            nextPatched.isPublished !== false
              ? toShowcasePayload(
                  nextPatched,
                  showcaseMeta.ownerUid,
                  showcaseMeta.createdAt,
                  syncedAtVal
                )
              : undefined,
        });

        if (ok) {
          writtenAppIds.add(cleanId);
          if (needsAppPatch) patchedMetadata += 1;
        }
      }
    } else {
      // Ensure /showcase stays synced if /apps exists as published but /showcase doc was missing
      const isPub = existingRaw.isPublished !== false;
      if (isPub && !existingShowcaseDoc) {
        const normalized = normalizeManagedProject(existingRaw, cleanId);
        const showcaseMeta = resolveDocMeta(undefined, user.uid);
        const syncedAtVal = serverTimestamp();
        const ok = await commitProjectPlan('showcase', `showcase/${cleanId}`, {
          cleanId,
          sourceProject: normalized,
          showcaseAction: 'set',
          showcasePayload: toShowcasePayload(
            normalized,
            showcaseMeta.ownerUid,
            showcaseMeta.createdAt,
            syncedAtVal
          ),
        });
        if (ok) {
          writtenAppIds.add(cleanId);
        }
      }
    }
  }

  // Automatically run step-by-step write-rule probe ONCE when /apps create fails with
  // permission-denied despite valid admin claims, successful server list/get, and zero schema errors.
  let writeProbe: WriteProbeReport | undefined;
  const shouldAutoProbe =
    isAdminUser(user) &&
    tokenClaims.claimEmailVerified !== false &&
    appsReadResult.status.source === 'server' &&
    errorDetails.some(
      (item) =>
        item.path.startsWith('apps/') &&
        item.errorCode === 'permission-denied' &&
        (!item.schemaViolations || item.schemaViolations.length === 0)
    );

  if (shouldAutoProbe) {
    try {
      writeProbe = await runWriteRuleDiagnosticProbe(user, 'auto');
    } catch (probeErr) {
      writeProbe = {
        ranAt: new Date().toISOString(),
        trigger: 'auto',
        conclusion: `자동 쓰기 권한 진단 실행 중 오류가 발생했습니다: ${
          probeErr instanceof Error ? probeErr.message : String(probeErr)
        }`,
        probes: [],
      };
    }
  }

  return {
    recoveredFromLocal,
    seededDefaults,
    patchedMetadata,
    errors,
    errorDetails,
    environment: env,
    preflight,
    writeProbe,
  };
}

export interface WriteProbeResult {
  id: string;
  label: string;
  path: string;
  status: 'pass' | 'fail' | 'skipped';
  errorCode?: string;
  errorMessage?: string;
  cleanedUp?: boolean;
  cleanupError?: string;
  note?: string;
}

export interface WriteProbeReport {
  ranAt: string;
  trigger?: 'auto' | 'manual';
  conclusion: string;
  probes: WriteProbeResult[];
}

const DIAG_PROBE_ID = 'diag-write-probe';

async function runSingleCreateProbe(params: {
  id: string;
  label: string;
  collectionName: 'apps' | 'accounts';
  payload: Record<string, unknown>;
}): Promise<WriteProbeResult> {
  const path = `${params.collectionName}/${DIAG_PROBE_ID}`;
  const ref = doc(db, params.collectionName, DIAG_PROBE_ID);

  try {
    await setDoc(ref, params.payload);
  } catch (err) {
    return {
      id: params.id,
      label: params.label,
      path,
      status: 'fail',
      errorCode: extractFirestoreErrorCode(err),
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }

  let cleanedUp = true;
  let cleanupError: string | undefined;
  try {
    await deleteDoc(ref);
  } catch (delErr) {
    cleanedUp = false;
    cleanupError = delErr instanceof Error ? delErr.message : String(delErr);
  }

  return {
    id: params.id,
    label: params.label,
    path,
    status: 'pass',
    cleanedUp,
    cleanupError,
  };
}

/**
 * Admin-only diagnostic probe that isolates which Firestore security rule clause
 * rejects /apps document creation. Every temporary probe document that succeeds
 * is immediately deleted.
 */
export async function runWriteRuleDiagnosticProbe(
  user: User,
  trigger: 'auto' | 'manual' = 'manual'
): Promise<WriteProbeReport> {
  const ranAt = new Date().toISOString();
  const probes: WriteProbeResult[] = [];

  if (!isAdminUser(user)) {
    return {
      ranAt,
      trigger,
      conclusion: `현재 로그인 계정(${user.email || '알 수 없음'})이 최고 관리자(${ADMIN_EMAIL}, 이메일 인증 완료)가 아니어서 쓰기 진단을 실행할 수 없습니다.`,
      probes,
    };
  }

  const refProject =
    INITIAL_PROJECTS.find((p) => p.id === 'sol-daye-study') ?? INITIAL_PROJECTS[0];

  const makeMinimalApp = (createdAtVal: unknown, syncedAtVal: unknown): Record<string, unknown> => ({
    id: DIAG_PROBE_ID,
    number: 'S-99',
    name: 'Diag Probe',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    theme: 'study',
    summary: 'Diagnostic minimal create check',
    purpose: 'Isolate Firestore create rule clause',
    ownerUid: user.uid,
    isPublished: false,
    createdAt: createdAtVal,
    syncedAt: syncedAtVal,
  });

  // 1. Minimal required-only /apps create with serverTimestamp()
  const minimalServerTs = await runSingleCreateProbe({
    id: 'apps-minimal-server-ts',
    label: '1) /apps 최소 필수 필드 (serverTimestamp)',
    collectionName: 'apps',
    payload: makeMinimalApp(serverTimestamp(), serverTimestamp()),
  });
  probes.push(minimalServerTs);

  if (minimalServerTs.status === 'fail') {
    // 2. Test Timestamp.now() to isolate serverTimestamp() vs request.time mismatch
    const minimalClientTs = await runSingleCreateProbe({
      id: 'apps-minimal-client-ts',
      label: '2) /apps 최소 필수 필드 (Timestamp.now)',
      collectionName: 'apps',
      payload: makeMinimalApp(Timestamp.now(), Timestamp.now()),
    });
    probes.push(minimalClientTs);

    // 3. Test /accounts minimal create to check if ALL collections reject writes
    const accountsMinimal = await runSingleCreateProbe({
      id: 'accounts-minimal-server-ts',
      label: '3) /accounts 최소 필수 필드 (serverTimestamp)',
      collectionName: 'accounts',
      payload: {
        id: DIAG_PROBE_ID,
        email: 'diag-probe@example.com',
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
        syncedAt: serverTimestamp(),
      },
    });
    probes.push(accountsMinimal);

    // 4. Recheck public /showcase server read to confirm live connectivity during write denial
    const showcaseCheck = await readCollectionStrict(collection(db, 'showcase'));
    probes.push({
      id: 'showcase-read-recheck',
      label: '4) /showcase 공개 읽기 재확인',
      path: 'showcase',
      status: showcaseCheck.status.source === 'server' ? 'pass' : 'fail',
      cleanedUp: true,
      errorCode: showcaseCheck.status.errorCode ?? undefined,
      errorMessage:
        showcaseCheck.status.source === 'server'
          ? undefined
          : showcaseCheck.status.errorMessage ?? '서버 조회 실패',
      note:
        showcaseCheck.status.source === 'server'
          ? `서버 조회 성공 (${showcaseCheck.status.count ?? 0}건)`
          : undefined,
    });

    let conclusion: string;
    if (minimalClientTs.status === 'pass') {
      conclusion =
        'serverTimestamp()가 request.time 규칙과 일치하지 않아 거부되는 현상이 확인되었습니다.';
    } else if (accountsMinimal.status === 'pass') {
      conclusion =
        '/accounts 생성은 허용되고 /apps 최소 필수 필드 생성만 거부되었습니다. 라이브 DB의 /apps 보안 규칙(isValidPrivateApp / hasValidSharedFields / request.time)을 확인해야 합니다.';
    } else {
      conclusion =
        '/apps와 /accounts 최소 문서 생성이 모두 거부되었습니다. 대상 DB의 실제 배포 규칙과 로컬 firestore.rules가 다르거나 쓰기가 차단된 상태일 가능성이 매우 높습니다.';
    }

    return { ranAt, trigger, conclusion, probes };
  }

  // If minimal /apps succeeded, isolate screenshots vs full payload
  const withShots = await runSingleCreateProbe({
    id: 'apps-with-screenshots',
    label: '2) /apps 최소 필드 + screenshots[0]',
    collectionName: 'apps',
    payload: {
      ...makeMinimalApp(serverTimestamp(), serverTimestamp()),
      screenshots: normalizeScreenshots(refProject.screenshots),
    },
  });
  probes.push(withShots);

  const fullPayload = toPrivateAppPayload(
    { ...refProject, id: DIAG_PROBE_ID, isPublished: false },
    user.uid,
    serverTimestamp(),
    serverTimestamp()
  );
  const fullApp = await runSingleCreateProbe({
    id: 'apps-full-sol-daye',
    label: `3) /apps 전체 필드 (${refProject.id} 기준)`,
    collectionName: 'apps',
    payload: fullPayload,
  });
  probes.push(fullApp);

  let conclusion: string;
  if (withShots.status === 'fail') {
    conclusion =
      '최소 필수 필드 생성은 성공했지만 screenshots 검증 규칙(isScreenshotsList)에서 거부되었습니다.';
  } else if (fullApp.status === 'fail') {
    conclusion =
      '최소 필드와 screenshots 생성은 성공했지만 전체 선택 필드 조합(link/문자열/배열/표현식 제한)에서 거부되었습니다. 개별 필드 분리가 필요합니다.';

    const optionalFields: Array<keyof typeof fullPayload> = [
      'category',
      'type',
      'status',
      'visualLabel',
      'visualCaption',
      'highlights',
      'tags',
      'tools',
      'link',
      'pendingUrl',
      'linkNote',
      'startedAt',
      'updatedAt',
      'publishPlatform',
      'aiStudioAccount',
      'githubAccount',
      'vercelAccount',
      'firebaseAccount',
      'googleAccount',
      'phoneNumber',
      'githubRepo',
      'vercelProject',
      'firebaseProjectId',
      'architectureNote',
      'safetyOrCheckNote',
    ];

    const failingFields: string[] = [];
    for (const field of optionalFields) {
      if (!(field in fullPayload)) continue;
      const singleRes = await runSingleCreateProbe({
        id: `apps-field-${String(field)}`,
        label: `4) 개별 필드 검증 (${String(field)})`,
        collectionName: 'apps',
        payload: {
          ...makeMinimalApp(serverTimestamp(), serverTimestamp()),
          [field]: fullPayload[field],
        },
      });
      if (singleRes.status === 'fail') {
        failingFields.push(String(field));
        probes.push(singleRes);
      }
    }

    if (failingFields.length > 0) {
      conclusion = `개별 필드 검증에서 다음 항목이 거부되었습니다: ${failingFields.join(', ')}`;
    } else {
      conclusion =
        '모든 개별 필드는 단독으로 통과했지만 전체 조합에서만 거부되었습니다(규칙 표현식 한도 또는 복합 조건 가능성).';
    }
  } else {
    // 4. Verify /apps full-payload update (create -> get server createdAt -> setDoc update -> delete)
    const updateRef = doc(db, 'apps', DIAG_PROBE_ID);
    let updateProbe: WriteProbeResult;
    try {
      await setDoc(updateRef, fullPayload);
      const createdSnap = await getDocFromServer(updateRef);
      const serverMeta = resolveDocMeta(
        createdSnap.exists() ? (createdSnap.data() as Record<string, unknown>) : undefined,
        user.uid
      );
      const updatedPayload = toPrivateAppPayload(
        {
          ...refProject,
          id: DIAG_PROBE_ID,
          isPublished: false,
          summary: `${refProject.summary} (update-probe)`.slice(0, 2500),
          link: 'https://cooldeal-game.ai.studio/',
        },
        serverMeta.ownerUid,
        serverMeta.createdAt,
        serverTimestamp()
      );
      await setDoc(updateRef, updatedPayload);
      updateProbe = {
        id: 'apps-full-update',
        label: '4) /apps 전체 필드 수정 (update)',
        path: `apps/${DIAG_PROBE_ID}`,
        status: 'pass',
        cleanedUp: true,
      };
    } catch (updErr) {
      updateProbe = {
        id: 'apps-full-update',
        label: '4) /apps 전체 필드 수정 (update)',
        path: `apps/${DIAG_PROBE_ID}`,
        status: 'fail',
        errorCode: extractFirestoreErrorCode(updErr),
        errorMessage: updErr instanceof Error ? updErr.message : String(updErr),
      };
    } finally {
      try {
        await deleteDoc(updateRef);
      } catch {
        // best-effort cleanup
      }
    }
    probes.push(updateProbe);

    if (updateProbe.status === 'fail') {
      conclusion =
        '/apps 생성(create)은 통과했지만 수정(update)만 거부되었습니다. 기존 문서의 ownerUid·createdAt 보존 조건 또는 update 보안 규칙을 확인해야 합니다.';
    } else {
      conclusion =
        '/apps 최소·스크린샷·전체 필드 생성 및 수정(update)이 모두 정상 통과했습니다! 이제 상단의 "다시 동기화"를 눌러 전체 앱 동기화를 진행해 보세요.';
    }
  }

  return { ranAt, trigger, conclusion, probes };
}

export function buildSyncDiagnosticReportText(params: {
  user: User;
  syncReport: SyncReport | null;
  syncError: string | null;
  consoleError: string | null;
  probeReport?: WriteProbeReport | null;
}): string {
  const env = params.syncReport?.environment ?? buildSyncEnvironmentSnapshot(params.user);
  const preflight = params.syncReport?.preflight;
  const effectiveProbe = params.probeReport ?? params.syncReport?.writeProbe ?? null;
  const lines = [
    '[Family Maker Book — 관리 콘솔 동기화 오류 진단 리포트]',
    `- 확인 시각: ${env.checkedAt}`,
    `- 접속 URL: ${env.origin || '알 수 없음'} (${env.environmentLabel})`,
    `- 클라이언트 빌드: ${env.clientBuildTag}`,
    `- 로그인 계정: ${env.email || '없음'} (UID: ${env.uid || '없음'}, 이메일인증: ${env.emailVerified ? '완료' : '미인증'}, 최고관리자: ${env.isAdmin ? '예' : '아니오'})`,
    `- Firebase 프로젝트 / DB: ${env.projectId} / ${env.databaseId}`,
  ];

  if (preflight) {
    const tc = preflight.tokenClaims;
    lines.push(
      `- ID 토큰 클레임: email=${tc.claimEmail || '없음'} | email_verified=${String(tc.claimEmailVerified)} | refreshed=${tc.refreshed ? '예' : '아니오'}${tc.error ? ` | error=${tc.error}` : ''}`
    );
    const fmtRead = (r: CollectionReadStatus) =>
      r.source === 'error'
        ? `오류(${r.errorCode || 'unknown'}: ${r.errorMessage || '권한 거부'})`
        : `${r.count ?? 0}건 (${r.source})`;
    lines.push(
      `- 서버 읽기 진단: /apps=${fmtRead(preflight.appsRead)} | /showcase=${fmtRead(preflight.showcaseRead)}`
    );
    lines.push(
      `- 스키마 사전 검증: 검사 ${preflight.schemaPreflight.checkedCount}건 | 위반 ${preflight.schemaPreflight.failedCount}건${preflight.schemaPreflight.issues.length > 0 ? ` (${preflight.schemaPreflight.issues.slice(0, 3).map((i) => `${i.collection}/${i.appId}:${i.violations.join('|')}`).join('; ')})` : ''}`
    );
  }

  if (effectiveProbe) {
    const triggerLabel = effectiveProbe.trigger === 'auto' ? '자동' : '수동';
    lines.push(
      `- 쓰기 권한 정밀 진단 [${triggerLabel}] (${effectiveProbe.ranAt}): ${effectiveProbe.conclusion}`
    );
    for (const p of effectiveProbe.probes) {
      const cleanupPart =
        p.status === 'pass'
          ? p.note
            ? ` | note=${p.note}`
            : ` | cleanup=${p.cleanedUp ? 'ok' : `fail(${p.cleanupError || 'unknown'})`}`
          : '';
      const errPart =
        p.status === 'fail' ? ` | code=${p.errorCode || 'unknown'} | msg=${p.errorMessage || ''}` : '';
      lines.push(`  * [${p.id}] ${p.label} | path=${p.path} | status=${p.status}${cleanupPart}${errPart}`);
    }
  }

  if (params.consoleError) {
    lines.push(`- 작업 오류: ${params.consoleError}`);
  }
  if (params.syncError) {
    lines.push(`- 동기화 요약: ${params.syncError}`);
  }
  if (params.syncReport && params.syncReport.errorDetails.length > 0) {
    lines.push(`- 실패 건수: ${params.syncReport.errorDetails.length}건`);
    for (const item of params.syncReport.errorDetails) {
      const schemaPart =
        item.schemaViolations && item.schemaViolations.length > 0
          ? ` | schemaViolations=${item.schemaViolations.join(',')}`
          : '';
      lines.push(
        `  * [${item.label}] path=${item.path} | op=${item.operationType} | code=${item.errorCode} | serverRead=${item.serverReadStatus || 'unknown'} | serverExists=${item.serverDocExists === null ? 'unknown' : String(item.serverDocExists)}${schemaPart} | msg=${item.rawMessage} | cause=${item.probableCause}`
      );
    }
  }
  return lines.join('\n');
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

export async function saveManagedProject(
  project: ManagedProject,
  user: User,
  _existingRecord?: ManagedProject | null
): Promise<void> {
  const cleanId = sanitizeProjectId(project.id);
  const appRef = doc(db, 'apps', cleanId);
  const showcaseRef = doc(db, 'showcase', cleanId);

  const [appSnap, showcaseSnap] = await Promise.all([
    getDocPreferServer(appRef),
    getDocPreferServer(showcaseRef),
  ]);
  const existingAppDoc = appSnap.exists()
    ? (appSnap.data() as Record<string, unknown>)
    : undefined;
  const existingShowcaseDoc = showcaseSnap.exists()
    ? (showcaseSnap.data() as Record<string, unknown>)
    : undefined;

  const appsMeta = resolveDocMeta(existingAppDoc, user.uid);
  const showcaseMeta = resolveDocMeta(existingShowcaseDoc, user.uid);
  const syncedAtVal = serverTimestamp();

  const normalized: ManagedProject = {
    ...project,
    id: cleanId,
    creator: inferCreator(project.builder, project.creator),
    screenshots: normalizeScreenshots(project.screenshots),
  };

  try {
    await commitDualWrite({
      cleanId,
      privatePayload: toPrivateAppPayload(
        normalized,
        appsMeta.ownerUid,
        appsMeta.createdAt,
        syncedAtVal
      ),
      showcaseAction: normalized.isPublished
        ? 'set'
        : existingShowcaseDoc
          ? 'delete'
          : 'none',
      showcasePayload: normalized.isPublished
        ? toShowcasePayload(normalized, showcaseMeta.ownerUid, showcaseMeta.createdAt, syncedAtVal)
        : undefined,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `apps/${cleanId}`);
  }
}

export async function deleteManagedProject(appId: string): Promise<void> {
  const cleanId = sanitizeProjectId(appId);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'showcase', cleanId));
  batch.delete(doc(db, 'apps', cleanId));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `apps/${cleanId}`);
  }
}

export function buildAiContextText(project: ManagedProject): string {
  const lines = [
    `### [${project.number}] ${project.name} (${project.id})`,
    `- **제작 빌더**: ${project.builder} (creator: ${project.creator})`,
    `- **분류 / 형태**: ${project.filterGroup} · ${project.type}`,
    `- **현재 상태**: ${project.status} (${project.isPublished ? '공개 전시관 노출' : '비공개'})`,
    `- **퍼블리쉬 위치 (주 배포 플랫폼)**: ${project.publishPlatform || '미지정'}`,
    `- **AI Studio 계정**: ${project.aiStudioAccount || '미지정'}`,
    `- **GitHub 계정 / 저장소**: ${[project.githubAccount, project.githubRepo].filter(Boolean).join(' · ') || '미지정'}`,
    `- **Vercel 계정 / 프로젝트**: ${[project.vercelAccount, project.vercelProject].filter(Boolean).join(' · ') || '미지정'}`,
    `- **Firebase 계정 / 프로젝트 ID**: ${[project.firebaseAccount, project.firebaseProjectId].filter(Boolean).join(' · ') || '미지정'}`,
    ...(project.googleAccount ? [`- **기타 Google 계정**: ${project.googleAccount}`] : []),
    `- **연결 전화번호**: ${project.phoneNumber || '미지정'}`,
    `- **공개 라이브 URL**: ${project.link || project.pendingUrl || '미공개 / 로컬'}`,
    `- **시작일 / 최근 수정일**: ${project.startedAt || '확인 필요'} / ${project.updatedAt || '확인 필요'}`,
    `- **활용 도구**: ${project.tools.length > 0 ? project.tools.join(', ') : '미지정'}`,
    `- **요약**: ${project.summary}`,
    `- **제작 목적**: ${project.purpose}`,
  ];

  if (project.architectureNote) {
    lines.push(`- **아키텍처·운영 메모**: ${project.architectureNote}`);
  }
  if (project.highlights.length > 0) {
    lines.push(`- **주요 특징**:\n${project.highlights.map((h) => `  - ${h}`).join('\n')}`);
  }

  return lines.join('\n');
}

export function buildAllAiContextText(projects: ManagedProject[]): string {
  const header = [
    `# 온가족 메이커북 (Family Maker Book) 통합 프로젝트 컨텍스트`,
    `- 총 프로젝트 수: ${projects.length}개`,
    `- 기준일: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ].join('\n');

  return header + projects.map(buildAiContextText).join('\n\n---\n\n');
}
