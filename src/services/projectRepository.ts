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
      const firestoreMap = new Map<string, ManagedProject>();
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
      const merged = new Map<string, ManagedProject>(firestoreMap);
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

async function getDocsPreferServer(
  refOrQuery: Query<DocumentData>
): Promise<QuerySnapshot<DocumentData>> {
  try {
    return await getDocsFromServer(refOrQuery);
  } catch {
    return getDocs(refOrQuery);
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
  env: SyncEnvironmentSnapshot;
  serverAppExists: boolean | null;
  serverAppData?: Record<string, unknown>;
  serverShowcaseExists: boolean | null;
}): string {
  const {
    cleanId,
    failedPath,
    rawMessage,
    errorCode,
    user,
    env,
    serverAppExists,
    serverAppData,
    serverShowcaseExists,
  } = params;

  if (errorCode === 'unavailable' || rawMessage.toLowerCase().includes('offline')) {
    return '네트워크 연결이 불안정하거나 Firestore 서버에 닿지 못했습니다. 연결 확인 후 다시 동기화를 눌러 주세요.';
  }

  if (!user.emailVerified) {
    return 'Google 계정의 이메일 인증(emailVerified)이 확인되지 않아 Firestore 보안 규칙에서 차단되었습니다.';
  }

  if (!isAdminUser(user)) {
    return `현재 로그인 계정(${user.email || '알 수 없음'})이 최고 관리자(${ADMIN_EMAIL})가 아니어서 쓰기 권한이 거부되었습니다.`;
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
    return `/apps/${cleanId} 문서가 서버에 없어 /showcase/${cleanId} 원자적 연계 규칙(exists)에 의해 거부되었습니다.`;
  }

  if (env.isPotentiallyStaleHost) {
    return `현재 구버전 배포 URL(${env.hostname})에서 이전 클라이언트가 실행 중일 수 있습니다. AI Studio 개발 미리보기에서 열거나 최신 버전을 다시 Publish·배포한 뒤 시도해 주세요.`;
  }

  return `Firestore 보안 규칙이 ${failedPath} 쓰기 요청을 거부했습니다. 로그인 계정(${ADMIN_EMAIL}), 최신 규칙 배포, 그리고 필드 스키마를 확인해 주세요.`;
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

  if (!isAdminUser(user)) {
    return {
      recoveredFromLocal: 0,
      seededDefaults: 0,
      patchedMetadata: 0,
      errors: [],
      errorDetails: [],
      environment: env,
    };
  }

  let existingAppsSnap;
  try {
    existingAppsSnap = await getDocsPreferServer(collection(db, 'apps'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'apps');
  }

  let existingShowcaseSnap;
  try {
    existingShowcaseSnap = await getDocsPreferServer(collection(db, 'showcase'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'showcase');
  }

  const existingAppsMap = new Map<string, Record<string, unknown>>();
  for (const d of existingAppsSnap.docs) {
    existingAppsMap.set(d.id, d.data() as Record<string, unknown>);
  }

  const existingShowcaseMap = new Map<string, Record<string, unknown>>();
  for (const d of existingShowcaseSnap.docs) {
    existingShowcaseMap.set(d.id, d.data() as Record<string, unknown>);
  }

  const localRecovered = readRecoveryLocalProjects();
  const writtenAppIds = new Set<string>();
  let recoveredFromLocal = 0;
  let seededDefaults = 0;
  let patchedMetadata = 0;
  const errors: string[] = [];
  const errorDetails: SyncErrorDetail[] = [];

  // Helper to commit a single project across /apps and /showcase with server-doc reconciliation retry
  const commitProjectPlan = async (
    stage: SyncStage,
    label: string,
    plan: DualWritePlan
  ): Promise<boolean> => {
    try {
      await commitDualWrite(plan);
      return true;
    } catch (firstErr) {
      let finalErr: unknown = firstErr;
      let serverAppExists: boolean | null = null;
      let serverAppData: Record<string, unknown> | undefined;
      let serverShowcaseExists: boolean | null = null;

      // Re-inspect server documents to resolve race conditions or stale cache metadata
      try {
        const [freshAppSnap, freshShowcaseSnap] = await Promise.all([
          getDocPreferServer(doc(db, 'apps', plan.cleanId)),
          getDocPreferServer(doc(db, 'showcase', plan.cleanId)),
        ]);
        serverAppExists = freshAppSnap.exists();
        serverAppData = freshAppSnap.exists()
          ? (freshAppSnap.data() as Record<string, unknown>)
          : undefined;
        serverShowcaseExists = freshShowcaseSnap.exists();

        if (plan.sourceProject && (serverAppExists || serverShowcaseExists)) {
          const syncedAtRetry = serverTimestamp();
          const retryAppsMeta = resolveDocMeta(serverAppData, user.uid);
          const freshShowcaseData = freshShowcaseSnap.exists()
            ? (freshShowcaseSnap.data() as Record<string, unknown>)
            : undefined;
          const retryShowcaseMeta = resolveDocMeta(freshShowcaseData, user.uid);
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
            if (freshShowcaseData) existingShowcaseMap.set(plan.cleanId, freshShowcaseData);
            return true;
          } catch (retryErr) {
            finalErr = retryErr;
          }
        }
      } catch {
        // Ignore diagnostic read failure and report original write error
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
      const probableCause = diagnoseSyncFailure({
        cleanId: plan.cleanId,
        failedPath,
        rawMessage: cleanRawMsg,
        errorCode,
        user,
        env,
        serverAppExists,
        serverAppData,
        serverShowcaseExists,
      });

      console.error(`Firestore sync error (${label}):`, rawMsg);
      errors.push(`${label}: ${rawMsg}`);
      errorDetails.push({
        appId: plan.cleanId,
        stage,
        label,
        path: failedPath,
        operationType: serverAppExists ? OperationType.UPDATE : OperationType.CREATE,
        errorCode,
        rawMessage: cleanRawMsg,
        probableCause,
        serverDocExists: failedPath.startsWith('showcase/')
          ? serverShowcaseExists
          : serverAppExists,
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
      cleanId === 'gogimill-junghwasan'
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

  return {
    recoveredFromLocal,
    seededDefaults,
    patchedMetadata,
    errors,
    errorDetails,
    environment: env,
  };
}

export function buildSyncDiagnosticReportText(params: {
  user: User;
  syncReport: SyncReport | null;
  syncError: string | null;
  consoleError: string | null;
}): string {
  const env = params.syncReport?.environment ?? buildSyncEnvironmentSnapshot(params.user);
  const lines = [
    '[Family Maker Book — 관리 콘솔 동기화 오류 진단 리포트]',
    `- 확인 시각: ${env.checkedAt}`,
    `- 접속 URL: ${env.origin || '알 수 없음'} (${env.environmentLabel})`,
    `- 클라이언트 빌드: ${env.clientBuildTag}`,
    `- 로그인 계정: ${env.email || '없음'} (UID: ${env.uid || '없음'}, 이메일인증: ${env.emailVerified ? '완료' : '미인증'}, 최고관리자: ${env.isAdmin ? '예' : '아니오'})`,
    `- Firebase 프로젝트 / DB: ${env.projectId} / ${env.databaseId}`,
  ];

  if (params.consoleError) {
    lines.push(`- 작업 오류: ${params.consoleError}`);
  }
  if (params.syncError) {
    lines.push(`- 동기화 요약: ${params.syncError}`);
  }
  if (params.syncReport && params.syncReport.errorDetails.length > 0) {
    lines.push(`- 실패 건수: ${params.syncReport.errorDetails.length}건`);
    for (const item of params.syncReport.errorDetails) {
      lines.push(
        `  * [${item.label}] path=${item.path} | op=${item.operationType} | code=${item.errorCode} | serverExists=${item.serverDocExists === null ? 'unknown' : String(item.serverDocExists)} | msg=${item.rawMessage} | cause=${item.probableCause}`
      );
    }
  }
  return lines.join('\n');
}

async function getDocPreferServer(ref: DocumentReference): Promise<DocumentSnapshot> {
  try {
    return await getDocFromServer(ref);
  } catch {
    return getDoc(ref);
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
