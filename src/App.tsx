import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  Lock,
  Maximize2,
  Share2,
  Wrench,
  X,
} from 'lucide-react';
import { AdminConsoleModal } from './components/AdminConsoleModal';
import { AppMiniLogo } from './components/AppMiniLogo';
import {
  INITIAL_PROJECTS,
  ManagedProject,
  PORTFOLIO_BRAND,
  PortfolioProject,
  ProjectScreenshot,
  ProjectTheme,
  sanitizePublicProject,
  sortProjectsChronologically,
} from './data/projects';
import { auth, googleProvider } from './lib/firebase';
import {
  isAdminUser,
  subscribePrivateApps,
  subscribePublicShowcase,
  syncAndRecoverAppsOnLogin,
  SyncReport,
} from './services/projectRepository';

type FilterOption = '전체' | '수석 빌더' | '주니어 빌더' | '웹 앱' | 'Windows 앱';

const FILTER_OPTIONS: FilterOption[] = [
  '주니어 빌더',
  '수석 빌더',
  '전체',
  '웹 앱',
  'Windows 앱',
];

function getBuilderShortTag(builder: PortfolioProject['builder']): string {
  if (builder.startsWith('수석 빌더')) return '수석 빌더';
  if (builder.startsWith('주니어 빌더')) return '주니어 빌더';
  return '함께 제작';
}

function matchesFilter(project: PortfolioProject, filter: FilterOption): boolean {
  if (filter === '전체') return true;
  if (filter === '수석 빌더') {
    return (
      project.builder === '수석 빌더 (Lead Builder)' ||
      project.builder === '함께 제작 (Lead & Junior)'
    );
  }
  if (filter === '주니어 빌더') {
    return (
      project.filterGroup === '주니어 빌더' ||
      (project.creator !== undefined && project.creator !== 'me') ||
      project.builder.includes('주니어') ||
      project.builder === '함께 제작 (Lead & Junior)'
    );
  }
  return project.filterGroup === filter;
}

function CardVisualBanner({
  project,
  onOpenDetail,
}: {
  project: PortfolioProject;
  onOpenDetail: () => void;
}) {
  const shots = project.screenshots;

  const themeStyles: Record<
    ProjectTheme,
    { bg: string; text: string; muted: string; border: string }
  > = {
    study: {
      bg: 'bg-[#f6f1e9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
    },
    market: {
      bg: 'bg-[#edf2ee]',
      text: 'text-[#182722]',
      muted: 'text-[#41594c]',
      border: 'border-[#d4dfd7]',
    },
    zami: {
      bg: 'bg-[#171614]',
      text: 'text-[#fdf8f5]',
      muted: 'text-[#cfc6b6]',
      border: 'border-[#33302b]',
    },
    pdf: {
      bg: 'bg-[#eee9e2]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e2dcd2]',
    },
    edu: {
      bg: 'bg-[#eef4ff]',
      text: 'text-[#152238]',
      muted: 'text-[#3f5885]',
      border: 'border-[#cfe0ff]',
    },
    family: {
      bg: 'bg-[#f2ede9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
    },
  };

  const t = themeStyles[project.theme] ?? themeStyles.study;

  if (shots.length > 0) {
    const centerShot = shots[0];
    const leftShot = shots[1];
    const rightShot = shots[4] || shots[2];
    const isDesktopShowcase =
      !shots.some((s) => s.layout === 'tall-mobile') &&
      (project.theme === 'market' ||
        project.theme === 'zami' ||
        project.theme === 'pdf' ||
        project.theme === 'family' ||
        project.filterGroup === 'Windows 앱' ||
        shots.some((s) => s.layout === 'tall-desktop'));

    return (
      <button
        type="button"
        onClick={onOpenDetail}
        className={`group relative flex h-52 sm:h-60 w-full flex-col justify-between overflow-hidden border-b px-4 sm:px-5 pt-3.5 pb-0 text-left ${t.bg} ${t.border} ${t.text}`}
      >
        {/* Unboxed Top Specimen Counter */}
        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider">
          <span className={`font-bold ${t.text}`}>화면 {shots.length}장</span>
          <span className={`opacity-75 ${t.muted}`}>{project.type}</span>
        </div>

        {shots.length === 1 && project.filterGroup === 'Windows 앱' ? (
          /* Single-Window Split Showcase (Windows Native Utility) */
          <div className="relative mx-auto my-auto flex h-44 w-full items-center justify-between gap-4 px-1">
            <div className="hidden sm:flex w-36 shrink-0 flex-col gap-2">
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff]/90 px-2.5 py-2">
                <span className="block font-mono text-[9px] tracking-wider text-[#56423d]">
                  PLATFORM
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#1c1b19]">
                  Windows 데스크톱
                </span>
              </div>
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff]/90 px-2.5 py-2">
                <span className="block font-mono text-[9px] tracking-wider text-[#56423d]">
                  WORKFLOW
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#92361e]">
                  우클릭 즉시 변환
                </span>
              </div>
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff]/90 px-2.5 py-2">
                <span className="block font-mono text-[9px] tracking-wider text-[#56423d]">
                  OUTPUT
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#41594c]">
                  같은 폴더 자동 저장
                </span>
              </div>
            </div>

            <div className="flex-1 sm:hidden min-w-0 space-y-1.5">
              <p className="font-mono text-[10px] tracking-widest opacity-80">
                {project.visualLabel}
              </p>
              <p className={`text-xs font-semibold leading-snug ${t.text}`}>
                {project.visualCaption}
              </p>
            </div>

            <div className="relative z-10 mx-auto sm:mx-0 sm:ml-auto h-44 shrink-0 overflow-hidden rounded-md border-2 border-[#1c1b19]/80 bg-white shadow-lg transition-transform duration-200 group-hover:-translate-y-1">
              <img
                src={centerShot.dataUrl}
                alt={centerShot.label || `${project.name} 대표 화면`}
                className="block h-full w-auto max-w-[215px] object-contain"
              />
            </div>
          </div>
        ) : isDesktopShowcase ? (
          /* Desktop / Web Window Layered Showcase */
          <div className="relative mx-auto my-auto flex h-44 w-full max-w-[410px] items-end justify-center pt-2">
            {leftShot && (
              <div
                className={`-mr-8 mb-1.5 h-32 w-28 sm:w-32 -rotate-6 overflow-hidden rounded-t-md border-2 shadow-md transition-transform duration-200 group-hover:-translate-x-2 group-hover:-rotate-8 ${
                  project.theme === 'zami'
                    ? 'border-[#c4924c]/70 bg-[#161513]'
                    : 'border-[#182722]/75 bg-white'
                }`}
              >
                <img
                  src={leftShot.dataUrl}
                  alt={leftShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}

            <div
              className={`relative z-10 flex h-40 w-56 sm:w-64 flex-col overflow-hidden rounded-t-lg border-2 shadow-xl transition-transform duration-200 group-hover:-translate-y-1 ${
                project.theme === 'zami'
                  ? 'border-[#c4924c] bg-[#161513]'
                  : 'border-[#182722] bg-white'
              }`}
            >
              <div
                className={`flex h-4 shrink-0 items-center gap-1 border-b px-2.5 ${
                  project.theme === 'zami'
                    ? 'border-[#38342e] bg-[#2a2621]'
                    : 'border-[#e2e7e4] bg-[#f4f6f5]'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#e06c53]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#e3b341]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#3fb950]" />
              </div>
              <img
                src={centerShot.dataUrl}
                alt={centerShot.label || `${project.name} 대표 화면`}
                className="min-h-0 w-full flex-1 object-cover object-top"
              />
            </div>

            {rightShot && (
              <div
                className={`-ml-8 mb-1.5 h-32 w-28 sm:w-32 rotate-6 overflow-hidden rounded-t-md border-2 shadow-md transition-transform duration-200 group-hover:translate-x-2 group-hover:rotate-8 ${
                  project.theme === 'zami'
                    ? 'border-[#c4924c]/70 bg-[#161513]'
                    : 'border-[#182722]/75 bg-white'
                }`}
              >
                <img
                  src={rightShot.dataUrl}
                  alt={rightShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}
          </div>
        ) : (
          /* Mobile Phone Frame Collage Stage */
          <div className="relative mx-auto my-auto flex h-44 w-full max-w-[380px] items-end justify-center pt-2">
            {leftShot && (
              <div className="-mr-5 mb-1 h-36 w-24 sm:w-28 -rotate-6 overflow-hidden rounded-t-xl border-2 border-[#1c1b19]/85 bg-white shadow-md transition-transform duration-200 group-hover:-translate-x-1.5 group-hover:-rotate-8">
                <img
                  src={leftShot.dataUrl}
                  alt={leftShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}

            <div className="relative z-10 h-44 w-32 sm:w-36 overflow-hidden rounded-t-xl border-[3px] border-[#1c1b19] bg-white shadow-xl transition-transform duration-200 group-hover:-translate-y-1">
              <img
                src={centerShot.dataUrl}
                alt={centerShot.label || `${project.name} 대표 화면`}
                className="h-full w-full object-cover object-top"
              />
            </div>

            {rightShot && (
              <div className="-ml-5 mb-1 h-36 w-24 sm:w-28 rotate-6 overflow-hidden rounded-t-xl border-2 border-[#1c1b19]/85 bg-white shadow-md transition-transform duration-200 group-hover:translate-x-1.5 group-hover:rotate-8">
                <img
                  src={rightShot.dataUrl}
                  alt={rightShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}
          </div>
        )}

        {/* Minimal Bottom Hover Hint */}
        <div className={`relative z-10 flex items-center justify-end py-2 text-[11px] ${t.muted}`}>
          <span
            className={`font-medium opacity-80 transition-all group-hover:opacity-100 ${
              project.theme === 'zami'
                ? 'text-[#fedc94]'
                : 'text-[#1c1b19] group-hover:text-[#92361e]'
            }`}
          >
            미리보기 →
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenDetail}
      className={`relative flex h-64 w-full flex-col justify-between overflow-hidden border-b p-5 text-left ${t.bg} ${t.border} ${t.text}`}
    >
      <div className={`flex items-center justify-between font-mono text-[11px] tracking-wider ${t.muted}`}>
        <span>SPEC {project.number}</span>
        <span>{project.category}</span>
      </div>
      <div className="my-auto">
        <p className="font-mono text-xs tracking-widest opacity-80">{project.visualLabel}</p>
        <p className={`mt-1 text-xs ${t.muted}`}>{project.visualCaption}</p>
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className={`font-mono ${t.muted}`}>{project.type}</span>
        <span className="font-semibold">상세 보기 →</span>
      </div>
    </button>
  );
}

export default function App() {
  const [showcaseProjects, setShowcaseProjects] = useState<PortfolioProject[]>(() =>
    sortProjectsChronologically(
      INITIAL_PROJECTS.filter((p) => p.isPublished !== false).map(sanitizePublicProject)
    )
  );
  const [privateProjects, setPrivateProjects] = useState<ManagedProject[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<SyncReport | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncedUidRef = useRef<string | null>(null);

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('주니어 빌더');
  const [detailProject, setDetailProject] = useState<PortfolioProject | null>(null);
  const [lightboxShot, setLightboxShot] = useState<ProjectScreenshot | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const runSafeSync = useCallback(async (user: User) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const report = await syncAndRecoverAppsOnLogin(user);
      setSyncReport(report);
      if (report.errors.length > 0) {
        setSyncError(`일부 앱 동기화 중 오류가 발생했습니다: ${report.errors[0]}`);
      }
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Firestore 동기화 중 오류가 발생했습니다.'
      );
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Public showcase subscription (/showcase)
  useEffect(() => {
    const unsub = subscribePublicShowcase((list) => {
      setShowcaseProjects(list);
    });
    return () => unsub();
  }, []);

  // Auth listener & private /apps subscription
  useEffect(() => {
    let unsubPrivate: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (unsubPrivate) {
        unsubPrivate();
        unsubPrivate = null;
      }

      if (user) {
        unsubPrivate = subscribePrivateApps(user, (appsList) => {
          setPrivateProjects(appsList);
        });

        if (isAdminUser(user) && syncedUidRef.current !== user.uid) {
          syncedUidRef.current = user.uid;
          void runSafeSync(user);
        }
      } else {
        syncedUidRef.current = null;
        setPrivateProjects([]);
        setSyncError(null);
        setConsoleOpen(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubPrivate) unsubPrivate();
    };
  }, [runSafeSync]);

  // Exclude apps explicitly marked unpublished when admin private state is active
  const projects = useMemo(() => {
    const publicOnly =
      privateProjects.length === 0
        ? showcaseProjects
        : (() => {
            const unpublishedIds = new Set(
              privateProjects.filter((p) => p.isPublished === false).map((p) => p.id)
            );
            return unpublishedIds.size === 0
              ? showcaseProjects
              : showcaseProjects.filter((p) => !unpublishedIds.has(p.id));
          })();
    return publicOnly.map(sanitizePublicProject);
  }, [showcaseProjects, privateProjects]);

  // Always include all Firestore /apps records plus any unseeded default projects while syncing
  const adminConsoleProjects = useMemo(() => {
    if (privateProjects.length === 0) {
      return sortProjectsChronologically(INITIAL_PROJECTS);
    }
    const map = new Map<string, ManagedProject>();
    for (const p of privateProjects) {
      map.set(p.id, p);
    }
    for (const defProj of INITIAL_PROJECTS) {
      if (!map.has(defProj.id)) {
        map.set(defProj.id, defProj);
      }
    }
    return sortProjectsChronologically(Array.from(map.values()));
  }, [privateProjects]);

  const handleOpenConsole = useCallback(async () => {
    setAuthError(null);
    if (currentUser) {
      setConsoleOpen(true);
      if (isAdminUser(currentUser)) {
        const existingIds = new Set(privateProjects.map((p) => p.id));
        const hasMissingDefault = INITIAL_PROJECTS.some((p) => !existingIds.has(p.id));
        if (hasMissingDefault && !isSyncing) {
          void runSafeSync(currentUser);
        }
      }
      return;
    }
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        setConsoleOpen(true);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google 로그인을 완료하지 못했습니다.';
      if (!message.includes('popup-closed-by-user')) {
        if (message.includes('auth/unauthorized-domain')) {
          setAuthError('UNAUTHORIZED_DOMAIN');
        } else if (message.includes('auth/popup-blocked')) {
          setAuthError(
            '브라우저에서 Google 로그인 팝업이 차단되었습니다. 브레이브(Brave) 쉴드·팝업 차단을 이 사이트에서 허용한 뒤 다시 시도해 주세요.'
          );
        } else {
          setAuthError(message);
        }
      }
    } finally {
      setAuthBusy(false);
    }
  }, [currentUser, privateProjects, isSyncing, runSafeSync]);

  const handleSwitchAccount = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '계정 전환 중 오류가 발생했습니다.';
      if (message.includes('auth/unauthorized-domain')) {
        setAuthError('UNAUTHORIZED_DOMAIN');
      } else if (message.includes('auth/popup-blocked')) {
        setAuthError(
          '브라우저에서 Google 로그인 팝업이 차단되었습니다. 브레이브(Brave) 쉴드·팝업 차단을 이 사이트에서 허용한 뒤 다시 시도해 주세요.'
        );
      } else {
        setAuthError(message);
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setConsoleOpen(false);
  }, []);

  const handleManualSync = useCallback(async () => {
    if (!currentUser) return;
    await runSafeSync(currentUser);
  }, [currentUser, runSafeSync]);

  const filterCounts = useMemo(() => {
    const counts = {} as Record<FilterOption, number>;
    for (const opt of FILTER_OPTIONS) {
      counts[opt] = projects.filter((p) => matchesFilter(p, opt)).length;
    }
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => matchesFilter(p, selectedFilter));
  }, [projects, selectedFilter]);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;

    const absoluteOgImage = `${window.location.origin}/og-cover.jpg`;
    const ogImgMeta = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImgMeta) ogImgMeta.content = absoluteOgImage;
    const twImgMeta = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
    if (twImgMeta) twImgMeta.content = absoluteOgImage;
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxShot) {
          setLightboxShot(null);
        } else if (detailProject) {
          setDetailProject(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxShot, detailProject]);

  const handleCopyShareLink = async () => {
    const urlToCopy = `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedShare(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = urlToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedShare(true);
    }
    window.setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#fdf8f5] text-[#1c1b19] flex flex-col">
      {/* Clean 3-Zone Top Bar (Compact 52px Mobile Header, Full PC Console Entry) */}
      <header className="sticky top-0 z-30 border-b border-[#e6e2de] bg-[#fdf8f5]/94 backdrop-blur-md">
        <div className="mx-auto flex h-[54px] md:h-[72px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          {/* Zone 1: Brand Mark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-[15px] sm:text-base font-bold tracking-tight text-[#1c1b19] whitespace-nowrap shrink-0 hover:text-[#92361e] transition-colors min-h-[44px]"
          >
            <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#92361e] text-[#fdf8f5]">
              <Bookmark className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span>{PORTFOLIO_BRAND.koName}</span>
          </a>

          {/* Zone 2: Clean Typography Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#56423d]">
            <a
              href="#projects"
              className="py-1 hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
            >
              만든 것들
            </a>
            <a
              href="#builders"
              className="py-1 hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
            >
              빌더 소개
            </a>
            <a
              href="#about"
              className="py-1 hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
            >
              작업실 철학
            </a>
          </nav>

          {/* Zone 3: Mobile Share CTA / Desktop Management Console Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="md:hidden inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#dfd9cb] bg-[#ffffff] px-3 text-xs font-semibold text-[#1c1b19] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#41594c]" />
                  <span className="text-[#41594c]">복사됨!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#92361e]" />
                  <span>자랑하기</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleOpenConsole()}
              className="hidden md:inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#1c1b19] px-4 text-sm font-semibold text-[#fdf8f5] hover:bg-[#92361e] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{authBusy ? 'Google 로그인 중...' : '통합 관리 콘솔'}</span>
            </button>
          </div>
        </div>
        {authError && (
          <div className="border-t border-[#e7b4ac] bg-[#fdf3ef] px-5 py-2.5 text-center text-xs text-[#92361e]">
            {authError === 'UNAUTHORIZED_DOMAIN' ? (
              <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-center gap-x-3 gap-y-1">
                <span>
                  현재 도메인(
                  <strong className="font-mono underline">{window.location.hostname}</strong>)이
                  Firebase 승인 도메인에 등록되지 않았습니다.
                </span>
                <a
                  href="https://console.firebase.google.com/project/ai-studio-applet-webapp-e8181/authentication/settings"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-bold underline hover:text-[#1c1b19]"
                >
                  <span>Firebase Auth 승인 도메인 설정 열기 (parksuna278)</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setAuthError(null)}
                  className="font-mono underline"
                >
                  닫기
                </button>
              </div>
            ) : (
              <>
                <span>{authError}</span>
                <button
                  type="button"
                  onClick={() => setAuthError(null)}
                  className="ml-3 font-mono underline"
                >
                  닫기
                </button>
              </>
            )}
          </div>
        )}
      </header>

      <main id="top" className="w-full flex-1">
        {/* SECTION 1: COMPACT MOBILE-FIRST HERO ARCHIVE COVER */}
        <section className="w-full border-b border-[#e6e2de] bg-[#fdfcf9]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-12 py-6 sm:py-11 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-9 lg:gap-12 items-center">
              {/* Left Editorial Narrative (7 cols) */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-4 sm:gap-6">
                <div className="space-y-2.5 sm:space-y-4">
                  <p className="font-mono text-[10px] sm:text-[11px] font-medium tracking-widest text-[#92361e]">
                    FAMILY MAKER BOOK · 2026
                  </p>

                  <h1 className="text-[28px] sm:text-4xl lg:text-[50px] font-bold tracking-tight text-[#1c1b19] leading-[1.18] text-balance">
                    불편함을 발견하면,
                    <br />
                    <span className="font-serif italic font-normal text-[#92361e]">
                      직접 도구로 만듭니다.
                    </span>
                  </h1>

                  <p className="max-w-xl text-[13.5px] sm:text-base leading-relaxed text-[#56423d]">
                    주니어 빌더와 수석 빌더가 일상과 학습에서 출발해 직접 만들고 다듬은 웹
                    앱·게임·도구들을 모아둔 가족 아카이브입니다.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  <a
                    href="#projects"
                    onClick={() => setSelectedFilter('주니어 빌더')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#92361e] px-4 sm:px-5 py-2.5 text-[13px] sm:text-sm font-semibold text-[#fdf8f5] shadow-xs hover:bg-[#b24d33] active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    <span>주니어 빌더 작품 보기</span>
                    <ArrowDown className="h-4 w-4" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#dfd9cb] bg-[#ffffff] px-3.5 sm:px-4 py-2.5 text-[13px] sm:text-sm font-medium text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="h-4 w-4 text-[#41594c]" />
                        <span className="text-[#41594c]">링크 복사됨!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4 text-[#92361e]" />
                        <span>친구에게 링크 자랑하기</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Clean Showcase Index Card with Bespoke Mini App Logos (5 cols) */}
              <div className="lg:col-span-5">
                <div className="flex w-full flex-col justify-between rounded-2xl border border-[#e6e2de] bg-[#ffffff] p-4 sm:p-5 shadow-[0_2px_14px_rgba(28,27,25,0.04)]">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#efeae4] pb-2.5">
                      <span className="text-[13px] font-bold text-[#1c1b19]">
                        {selectedFilter === '주니어 빌더'
                          ? '주니어 빌더 작품 목록'
                          : `${selectedFilter} 작품 목록`}
                      </span>
                      <span className="font-mono text-[11px] font-bold tabular-nums text-[#92361e]">
                        {filteredProjects.length} / {projects.length}
                      </span>
                    </div>

                    <ul className="mt-1 divide-y divide-[#f2ede7] max-h-[280px] overflow-y-auto pr-0.5">
                      {filteredProjects.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => setDetailProject(p)}
                            className="group flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-left transition-colors hover:text-[#92361e]"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <AppMiniLogo project={p} size="sm" />
                              <div className="min-w-0">
                                <span className="block truncate text-[13.5px] font-semibold text-[#1c1b19] group-hover:text-[#92361e]">
                                  {p.name}
                                </span>
                                <span className="block truncate font-mono text-[10.5px] tabular-nums text-[#8a726c]">
                                  NO.{p.number} · {p.startedAt || '2026'} · {p.type}
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-[#b7a9a2] transition-transform group-hover:translate-x-0.5 group-hover:text-[#92361e]" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-[#efeae4] pt-2.5 text-[11px] text-[#56423d]">
                    <span>
                      {selectedFilter === '주니어 빌더'
                        ? '직접 만들고 바로 쓰는 웹 앱 · 게임'
                        : '제작 연대기 순 정렬'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFilter(selectedFilter === '주니어 빌더' ? '수석 빌더' : '주니어 빌더')
                      }
                      className="min-h-[36px] font-semibold text-[#41594c] hover:text-[#92361e] underline underline-offset-4"
                    >
                      {selectedFilter === '주니어 빌더'
                        ? `수석 빌더 (${filterCounts['수석 빌더']}) →`
                        : `주니어 빌더 (${filterCounts['주니어 빌더']}) →`}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: BUILT TOOLS CATALOG (#projects) */}
        <section id="projects" className="w-full scroll-mt-16 md:scroll-mt-20 bg-[#fdf8f5]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-12 py-8 sm:py-14 space-y-6 sm:space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#e6e2de] pb-5">
              <div>
                <p className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-[#92361e]">
                  {selectedFilter === '주니어 빌더'
                    ? 'JUNIOR BUILDER SHOWCASE'
                    : 'ARTIFACTS CATALOG'}
                </p>
                <h2 className="mt-1 text-2xl sm:text-[34px] font-bold tracking-tight text-[#1c1b19]">
                  {selectedFilter === '주니어 빌더' ? '내가 만든 것들' : '만든 것들'}
                  <span className="text-[#92361e]">.</span>
                </h2>
                <p className="mt-1 text-[13px] sm:text-sm text-[#56423d]">
                  {selectedFilter === '주니어 빌더'
                    ? '주니어 빌더가 직접 만든 앱과 게임입니다. 탭을 넘겨 수석 빌더 작품도 확인해 보세요.'
                    : '제작 시작일 순으로 실제 사용 중인 앱과 다듬고 있는 프로젝트를 소개합니다.'}
                </p>
              </div>

              {/* Mobile Horizontal Scrollable Segmented Tabs */}
              <div className="no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
                <div className="inline-flex w-max items-center gap-1 rounded-xl border border-[#e6e2de] bg-[#f3ede6] p-1">
                  {FILTER_OPTIONS.map((group) => {
                    const isActive = selectedFilter === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setSelectedFilter(group)}
                        className={`min-h-[38px] rounded-lg px-3 py-1.5 font-mono text-xs tabular-nums whitespace-nowrap shrink-0 transition-all ${
                          isActive
                            ? 'bg-[#ffffff] font-bold text-[#92361e] shadow-xs'
                            : 'text-[#56423d] hover:text-[#1c1b19]'
                        }`}
                      >
                        {group} ({filterCounts[group]})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d6c9c2] bg-[#ffffff] p-10 text-center">
                <p className="text-sm font-semibold text-[#1c1b19]">
                  &lsquo;{selectedFilter}&rsquo; 분류로 등록된 프로젝트가 아직 없습니다.
                </p>
                <p className="mt-1.5 text-xs text-[#56423d]">
                  선택하신 분류에 해당하는 프로젝트가 아직 등록되지 않았습니다.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-7">
                {filteredProjects.map((project) => {
                  const hasConfirmedLink = Boolean(project.link.trim());
                  const builderShortTag = getBuilderShortTag(project.builder);
                  const isJuniorMade = builderShortTag === '주니어 빌더';

                  return (
                    <article
                      key={project.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#e6e2de] bg-[#ffffff] shadow-[0_2px_12px_rgba(28,27,25,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d5cbc3] hover:shadow-[0_10px_28px_rgba(28,27,25,0.07)]"
                    >
                      <CardVisualBanner
                        project={project}
                        onOpenDetail={() => setDetailProject(project)}
                      />

                      <div className="flex flex-1 flex-col justify-between gap-3.5 p-4 sm:p-6">
                        <div className="space-y-2.5">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => setDetailProject(project)}
                              className="shrink-0 pt-0.5 focus:outline-none"
                              aria-label={`${project.name} 상세 보기`}
                            >
                              <AppMiniLogo project={project} size="md" />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] tabular-nums">
                                <span className="text-[#8a726c]">
                                  NO.{project.number} · {project.startedAt || '2026'}
                                </span>
                                <span className="text-[#d4cac2]" aria-hidden="true">
                                  ·
                                </span>
                                <span
                                  className={`font-semibold ${
                                    isJuniorMade ? 'text-[#41594c]' : 'text-[#92361e]'
                                  }`}
                                >
                                  {builderShortTag}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => setDetailProject(project)}
                                className="mt-0.5 block w-full text-left group"
                              >
                                <h3 className="text-[17px] sm:text-xl font-bold tracking-tight text-[#1c1b19] group-hover:text-[#92361e] transition-colors leading-snug">
                                  {project.name}
                                </h3>
                              </button>
                            </div>
                          </div>

                          <p className="text-[13.5px] sm:text-sm leading-relaxed text-[#56423d] line-clamp-2">
                            {project.summary}
                          </p>

                          {project.tools.length > 0 && (
                            <p className="font-mono text-[11px] text-[#8a726c] truncate">
                              {project.tools.slice(0, 4).join(' · ')}
                            </p>
                          )}
                        </div>

                        {/* Clean Touch-Ready Card Footer */}
                        <div className="flex items-center justify-between gap-3 border-t border-[#f0ebe5] pt-3">
                          {hasConfirmedLink ? (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#92361e] px-4 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] active:scale-[0.98] transition-all whitespace-nowrap"
                            >
                              <span>앱 열기</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <span className="inline-flex min-h-[42px] items-center gap-1.5 font-mono text-[11px] text-[#735b20]">
                              <Lock className="h-3.5 w-3.5 shrink-0" />
                              <span className="leading-tight">
                                {project.linkNote || '실사용 중이라 배포 주소는 비공개입니다'}
                              </span>
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => setDetailProject(project)}
                            className="inline-flex min-h-[42px] items-center gap-1 px-2 text-xs font-semibold text-[#56423d] hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>자세히 보기</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: THE BUILDERS (#builders) */}
        <section
          id="builders"
          className="w-full scroll-mt-20 border-t border-b border-[#e6e2de] bg-[#f8f3ef]"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-14 sm:py-18">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Manifesto (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
                <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                  SECTION 03 / ROLES
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-[#1c1b19] leading-snug">
                  빌더 소개
                  <span className="block font-serif text-lg font-normal italic text-[#56423d] mt-1">
                    The Builders
                  </span>
                </h2>
                <p className="text-sm leading-relaxed text-[#56423d]">
                  필요를 먼저 발견하고 직접 만들어 보는 수석 빌더와, 곁에서 함께 사용하고
                  아이디어를 보태는 주니어 빌더의 공동 작업 기록입니다.
                </p>

                <div className="rounded-sm border border-[#e6e2de] bg-[#f2ede9] p-4">
                  <span className="block font-mono text-[10px] tracking-wider text-[#56423d]">
                    TEAM COMPOSITION
                  </span>
                  <p className="mt-1 text-base font-bold text-[#1c1b19]">
                    Lead & Junior Builders
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#56423d]">
                    기획, 화면 구성, 구현, 일상 사용 검증을 가족 생활 속에서 직접 이어갑니다.
                  </p>
                </div>
              </div>

              {/* Right 2-Column Dossier Cards (8 cols) */}
              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {PORTFOLIO_BRAND.builders.map((b, idx) => {
                  const isLead = idx === 0;
                  const leadApps = projects.filter(
                    (p) =>
                      p.builder.startsWith('수석 빌더') ||
                      p.builder === '함께 제작 (Lead & Junior)'
                  );
                  const juniorApps = projects.filter((p) => matchesFilter(p, '주니어 빌더'));
                  const relatedTitles = isLead
                    ? [
                        ...leadApps.map((p) => p.name.split(' (')[0]),
                        `(${leadApps.length}개 앱 제작)`,
                      ]
                    : [
                        ...juniorApps.map((p) => p.name.split(' (')[0]),
                        `(${juniorApps.length}개 단독 제작)`,
                      ];

                  return (
                    <div
                      key={b.roleEn}
                      className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6 shadow-[0_1px_4px_rgba(28,27,25,0.04)]"
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-[#e6e2de] pb-2.5 font-mono text-[11px]">
                          <span
                            className={`font-bold ${isLead ? 'text-[#92361e]' : 'text-[#41594c]'}`}
                          >
                            SPEC NO. B-0{idx + 1}
                          </span>
                          <span className="text-[#56423d]">
                            {isLead ? 'BUILD & ARCHITECTURE' : `${juniorApps.length} LIVE APPS`}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-3.5">
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#e6e2de] bg-[#f2ede9] ${
                              isLead ? 'text-[#92361e]' : 'text-[#41594c]'
                            }`}
                          >
                            {isLead ? (
                              <Wrench className="h-5 w-5" />
                            ) : (
                              <Lightbulb className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-[#1c1b19]">{b.roleKo}</h3>
                            <p className="font-mono text-xs text-[#56423d]">{b.roleEn}</p>
                          </div>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-[#56423d]">
                          {b.description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-[#e6e2de] pt-3">
                        <span className="block font-mono text-[10px] text-[#56423d]">
                          제작 프로젝트
                        </span>
                        <p className="mt-1.5 text-xs font-medium text-[#1c1b19] leading-relaxed">
                          {relatedTitles.join(' · ')}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: WORKSHOP PHILOSOPHY (#about) */}
        <section id="about" className="w-full scroll-mt-20 bg-[#fdf8f5]">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                SECTION 04 / ETHOS
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1c1b19]">
                작업실 철학
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#56423d]">
                거창한 상용 소프트웨어가 아닌, 매일 마주치는 일상의 마찰을 덜어내는 3가지
                제작 기준입니다.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[#e6e2de] pb-2.5">
                    <span className="font-mono text-xs font-bold text-[#92361e]">
                      01 / 시작 (ORIGIN)
                    </span>
                    <Compass className="h-4 w-4 text-[#8a726c]" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1c1b19]">구체적인 필요에서 출발</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#56423d]">
                    모든 도구는 가족 식탁의 대화와 사소한 불편에서 출발합니다. 기존 앱이 너무
                    복잡하거나 우리 생활 패턴과 맞지 않을 때 직접 만듭니다.
                  </p>
                </div>
                <p className="mt-5 border-t border-[#e6e2de] pt-3 font-mono text-[11px] text-[#56423d]">
                  FOCUS: RELEVANCE OVER GENERALITY
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[#e6e2de] pb-2.5">
                    <span className="font-mono text-xs font-bold text-[#41594c]">
                      02 / 원칙 (LEANNESS)
                    </span>
                    <Wrench className="h-4 w-4 text-[#8a726c]" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1c1b19]">군더더기 없는 본질</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#56423d]">
                    불필요한 화면과 과한 설정을 덜어내고, 실제로 자주 누르는 핵심 흐름에만
                    집중합니다. 가족이 안심하고 쓸 수 있는 환경을 우선합니다.
                  </p>
                </div>
                <p className="mt-5 border-t border-[#e6e2de] pt-3 font-mono text-[11px] text-[#56423d]">
                  FOCUS: SIMPLICITY & PRIVACY
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[#e6e2de] pb-2.5">
                    <span className="font-mono text-xs font-bold text-[#735b20]">
                      03 / 지속 (LIVING TOOLS)
                    </span>
                    <BookOpen className="h-4 w-4 text-[#8a726c]" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1c1b19]">함께 고쳐 쓰는 도구</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#56423d]">
                    한 번 만들고 끝나는 것이 아니라, 직접 써보며 불편한 점을 발견할 때마다
                    수석 빌더와 주니어 빌더가 함께 다듬어 갑니다.
                  </p>
                </div>
                <p className="mt-5 border-t border-[#e6e2de] pt-3 font-mono text-[11px] text-[#56423d]">
                  FOCUS: LIFELONG CRAFTSMANSHIP
                </p>
              </div>
            </div>

            {/* Workshop Quote Banner */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] p-6">
              <div className="flex items-start sm:items-center gap-4">
                <BookOpen className="h-7 w-7 shrink-0 text-[#92361e]" aria-hidden="true" />
                <div>
                  <p className="text-base sm:text-lg font-bold text-[#1c1b19]">
                    &ldquo;우리가 만든 도구들이 우리 가족의 일상을 돕고, 함께한 시간을
                    기억합니다.&rdquo;
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#56423d]">
                    — 온가족 메이커북 (Family Maker Book)
                  </p>
                </div>
              </div>
              <a
                href="#projects"
                className="font-mono text-xs font-bold text-[#92361e] hover:underline whitespace-nowrap shrink-0"
              >
                모든 도구 다시 보기 ↑
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Archival Footer + Subtle Mobile Console Lock Entry */}
      <footer className="border-t border-[#e6e2de] bg-[#f2ede9]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-12 py-7 sm:py-8 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-[#1c1b19]">
                  {PORTFOLIO_BRAND.koName}
                </span>
                <span className="font-mono text-[11px] text-[#56423d]">VOL. 01</span>
              </div>
              <p className="text-xs text-[#56423d]">
                불편함을 발견하면, 직접 도구로 만듭니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#dfd9cb] bg-[#ffffff] px-3.5 py-1.5 font-mono text-xs font-bold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#41594c]" />
                    <span className="text-[#41594c]">링크 복사됨</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span>공유 링크 복사</span>
                  </>
                )}
              </button>

              <a
                href="#top"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#dfd9cb] bg-[#ece7e3] px-3.5 py-1.5 font-mono text-xs font-bold text-[#1c1b19] hover:bg-[#e6e2de] transition-colors whitespace-nowrap shrink-0"
              >
                <span>위로</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#e6e2de] pt-3.5 font-mono text-[11px] text-[#56423d]">
            <span className="truncate">© 2026 {PORTFOLIO_BRAND.enName}.</span>
            <span className="hidden md:inline">
              ALIAS: familymakerbook · DOCUMENT REF: FMB-SPEC-2026
            </span>
            {/* Mobile-only quiet Admin Console lock link */}
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleOpenConsole()}
              className="md:hidden inline-flex min-h-[36px] items-center gap-1 text-[11px] text-[#8a726c] hover:text-[#92361e] disabled:opacity-60 transition-colors shrink-0"
              aria-label="관리 콘솔 열기"
            >
              <Lock className="h-3 w-3" />
              <span>{authBusy ? '로그인 중...' : '관리 콘솔'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Private Integrated Management Console Modal (/apps) */}
      {consoleOpen && currentUser && (
        <AdminConsoleModal
          user={currentUser}
          projects={adminConsoleProjects}
          syncReport={syncReport}
          syncError={syncError}
          isSyncing={isSyncing}
          onManualSync={handleManualSync}
          onSignOut={handleSignOut}
          onSwitchAccount={handleSwitchAccount}
          onClose={() => setConsoleOpen(false)}
        />
      )}

      {/* Project Detail Specimen Modal */}
      {detailProject && (
        <ProjectDetailModal
          key={detailProject.id}
          project={detailProject}
          onClose={() => setDetailProject(null)}
          onZoomScreenshot={(shot) => setLightboxShot(shot)}
        />
      )}

      {/* Fullscreen Lightbox for Screenshots (Supports Scrolling Tall Captures) */}
      {lightboxShot && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#171614]/88 p-4 backdrop-blur-xs"
          onClick={() => setLightboxShot(null)}
        >
          <div
            className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-lg border border-[#4a453e] bg-[#171614] shadow-2xl ${
              lightboxShot.layout === 'tall-desktop' ? 'max-w-4xl' : 'max-w-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#33302b] px-4 py-3 text-xs text-[#e2ddd1]">
              <span className="truncate pr-4">
                {lightboxShot.caption || lightboxShot.label || '앱 스크린샷 확대 보기'}
              </span>
              <button
                type="button"
                onClick={() => setLightboxShot(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#2a2723] text-[#f4f1e9] hover:bg-[#3a3630] transition-colors"
                aria-label="큰 화면 닫기"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-[#0f0e0d] p-4 flex justify-center items-start">
              <img
                src={lightboxShot.dataUrl}
                alt={lightboxShot.caption || '앱 스크린샷 확대 보기'}
                className={
                  lightboxShot.layout === 'tall-mobile'
                    ? 'h-auto w-full max-w-[440px] rounded-md'
                    : lightboxShot.layout === 'tall-desktop'
                      ? 'h-auto w-full max-w-3xl rounded-md'
                      : 'max-h-[78vh] w-auto object-contain rounded-md'
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ProjectDetailModalProps {
  project: PortfolioProject;
  onClose: () => void;
  onZoomScreenshot: (shot: ProjectScreenshot) => void;
}

function ProjectDetailModal({
  project,
  onClose,
  onZoomScreenshot,
}: ProjectDetailModalProps) {
  const [shotIdx, setShotIdx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const shots = project.screenshots;
  const safeIdx = Math.min(shotIdx, Math.max(0, shots.length - 1));
  const activeShot = shots[safeIdx] ?? null;

  useEffect(() => {
    const handleArrow = (e: KeyboardEvent) => {
      if (shots.length <= 1) return;
      if (e.key === 'ArrowRight') {
        setShotIdx((prev) => (prev + 1) % shots.length);
      } else if (e.key === 'ArrowLeft') {
        setShotIdx((prev) => (prev - 1 + shots.length) % shots.length);
      }
    };
    window.addEventListener('keydown', handleArrow);
    return () => window.removeEventListener('keydown', handleArrow);
  }, [shots.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (shots.length <= 1 || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 40) {
      if (diff < 0) {
        setShotIdx((safeIdx + 1) % shots.length);
      } else {
        setShotIdx((safeIdx - 1 + shots.length) % shots.length);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#171614]/65 backdrop-blur-sm p-0 sm:p-6 lg:p-8"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-[1160px] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-[0_20px_50px_rgba(23,22,20,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden pt-2 pb-0.5 bg-[#fdfcf9]">
          <div className="mx-auto h-1 w-10 rounded-full bg-[#dfd9cb]" />
        </div>

        {/* Top Specimen Sheet Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd9cb] bg-[#fdfcf9] px-4 sm:px-8 py-3 sm:py-4 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <AppMiniLogo project={project} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[10px] text-[#8a726c]">
                <span>SPEC NO.{project.number}</span>
                <span>·</span>
                <span className="truncate">{project.type}</span>
              </div>
              <h2 className="truncate text-base sm:text-xl font-bold text-[#1c1b19]">
                {project.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {activeShot && (
              <button
                type="button"
                onClick={() => onZoomScreenshot(activeShot)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#e6e2de] bg-[#f2ede9] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:bg-[#e6e2de] transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">크게 보기</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f2ede9] text-[#56423d] hover:bg-[#ffdad6] hover:text-[#93000a] transition-colors"
              aria-label="모달 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Upper Drafting Grid Viewer Stage (Touch-Swipe Enabled) */}
          {activeShot ? (
            <section
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative flex flex-col items-center border-b border-[#e6e2de] bg-[#f7f4ee] px-3 sm:px-8 pt-5 pb-6 overflow-hidden"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  backgroundImage: 'radial-gradient(#dfd9cb 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              />

              {/* Screen Tab Switcher */}
              {shots.length > 1 && (
                <div className="relative z-10 w-full max-w-4xl overflow-x-auto no-scrollbar pb-1.5">
                  <div className="mx-auto flex w-max items-center gap-1 rounded-xl bg-[#ede8df]/90 p-1">
                    {shots.map((s, idx) => {
                      const active = idx === safeIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setShotIdx(idx)}
                          className={`min-h-[34px] rounded-lg px-3 py-1 font-mono text-[11px] whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#fdfcf9] font-bold text-[#92361e] shadow-xs'
                              : 'text-[#56423d] hover:text-[#1c1b19]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')} {s.label || `화면 ${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Device / Browser Frame + Arrows */}
              <div className="relative z-10 mt-3.5 flex w-full max-w-4xl items-center justify-between gap-1.5 sm:gap-5">
                {shots.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setShotIdx((safeIdx - 1 + shots.length) % shots.length)}
                    className="group flex flex-col items-center gap-1 p-1 text-[#56423d] hover:text-[#92361e] shrink-0 transition-colors"
                    aria-label="이전 스크린샷"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd9cb] bg-[#fdfcf9] shadow-xs group-hover:bg-[#ffdbd2]">
                      <ChevronLeft className="h-5 w-5" />
                    </span>
                    <span className="hidden md:block font-mono text-[10px]">PREV</span>
                  </button>
                ) : (
                  <div className="hidden sm:block w-10 shrink-0" />
                )}

                <div className="flex flex-1 justify-center">
                  {activeShot.layout === 'tall-mobile' ? (
                    <div className="relative w-full max-w-[330px] overflow-hidden rounded-[28px] border-[6px] border-[#1c1b19] bg-white shadow-[0_16px_36px_rgba(23,22,20,0.18)]">
                      <div className="h-[430px] overflow-y-auto">
                        <img
                          src={activeShot.dataUrl}
                          alt={activeShot.caption || `${project.name} 화면`}
                          className="block h-auto w-full"
                        />
                      </div>
                    </div>
                  ) : activeShot.layout === 'tall-desktop' ? (
                    <div className="relative w-full max-w-[640px] overflow-hidden rounded-lg border-2 border-[#1c1b19]/85 bg-white shadow-[0_16px_36px_rgba(23,22,20,0.16)]">
                      <div className="flex h-5 items-center gap-1.5 border-b border-[#e5e2d9] bg-[#f4f1e9] px-3">
                        <span className="h-2 w-2 rounded-full bg-[#e06c53]" />
                        <span className="h-2 w-2 rounded-full bg-[#e3b341]" />
                        <span className="h-2 w-2 rounded-full bg-[#3fb950]" />
                      </div>
                      <div className="h-[420px] overflow-y-auto">
                        <img
                          src={activeShot.dataUrl}
                          alt={activeShot.caption || `${project.name} 화면`}
                          className="block h-auto w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-lg border border-[#dfd9cb] bg-white shadow-[0_12px_28px_rgba(23,22,20,0.12)]">
                      <img
                        src={activeShot.dataUrl}
                        alt={activeShot.caption || `${project.name} 화면`}
                        className="block max-h-[430px] w-auto object-contain"
                      />
                    </div>
                  )}
                </div>

                {shots.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setShotIdx((safeIdx + 1) % shots.length)}
                    className="group flex flex-col items-center gap-1 p-1 text-[#56423d] hover:text-[#92361e] shrink-0 transition-colors"
                    aria-label="다음 스크린샷"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd9cb] bg-[#fdfcf9] shadow-xs group-hover:bg-[#ffdbd2]">
                      <ChevronRight className="h-5 w-5" />
                    </span>
                    <span className="hidden md:block font-mono text-[10px]">NEXT</span>
                  </button>
                ) : (
                  <div className="hidden sm:block w-10 shrink-0" />
                )}
              </div>

              {/* Lower Screen Indicator */}
              <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 text-center font-mono text-[11px] text-[#56423d]">
                <span className="font-bold tabular-nums text-[#92361e]">
                  SCREEN {String(safeIdx + 1).padStart(2, '0')} OF{' '}
                  {String(shots.length).padStart(2, '0')}
                </span>
                <span className="text-[#cfc8bd]" aria-hidden="true">
                  /
                </span>
                <span>{activeShot.caption}</span>
              </div>
            </section>
          ) : (
            <section className="border-b border-[#e6e2de] bg-[#f7f4ee] px-6 py-8 text-center text-xs text-[#56423d]">
              등록된 앱 스크린샷이 아직 없습니다.
            </section>
          )}

          {/* Lower 2-Column Editorial Notes & Metadata */}
          <section className="bg-[#fdfcf9] px-5 sm:px-8 py-7 lg:py-9">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              {/* Left Main Column (8 cols) */}
              <div className="lg:col-span-8 space-y-8">
                {/* 01. Genesis & Purpose */}
                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                    01. GENESIS & PURPOSE
                  </p>
                  <h3 className="text-xl font-bold text-[#1c1b19]">만든 배경 & 목적</h3>
                  <p className="text-[15px] font-medium leading-relaxed text-[#1c1b19]">
                    {project.summary}
                  </p>
                  <p className="text-sm leading-relaxed text-[#56423d]">{project.purpose}</p>
                </div>

                {/* 02. Architectural Highlights */}
                <div className="space-y-3 border-t border-[#e6e2de] pt-6">
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                    02. KEY HIGHLIGHTS
                  </p>
                  <h3 className="text-xl font-bold text-[#1c1b19]">주요 특징 및 구성</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                    {project.highlights.map((highlight, idx) => {
                      const badgeColor =
                        idx === 0
                          ? 'bg-[#ffdbd2] text-[#92361e]'
                          : idx === 1
                            ? 'bg-[#ffdf9c] text-[#735b20]'
                            : 'bg-[#cde9d8] text-[#41594c]';
                      return (
                        <div
                          key={idx}
                          className="flex flex-col justify-between gap-3 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] p-4"
                        >
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-xs font-mono text-xs font-bold tabular-nums ${badgeColor}`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </div>
                          <p className="text-xs leading-relaxed text-[#1c1b19]">{highlight}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Sidebar Column (4 cols) */}
              <aside className="lg:col-span-4 self-start rounded-sm border border-[#e6e2de] bg-[#f8f3ef] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#dfd9cb] pb-3 font-mono text-[11px] tracking-wider text-[#56423d]">
                  <span className="font-bold">PROJECT METADATA</span>
                  <span>{project.category}</span>
                </div>

                <dl className="space-y-4 text-xs">
                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      제작 빌더
                    </dt>
                    <dd className="mt-1 font-semibold text-[#1c1b19]">{project.builder}</dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      제작 시작 / 최근 수정
                    </dt>
                    <dd className="mt-1 font-mono tabular-nums text-[#1c1b19]">
                      {project.startedAt || '확인 필요'} / {project.updatedAt || '확인 필요'}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      활용 도구
                    </dt>
                    <dd className="mt-1 font-mono text-[#1c1b19]">
                      {project.tools.length > 0 ? project.tools.join(' · ') : '확인 필요'}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      앱 태그
                    </dt>
                    <dd className="mt-1 font-mono text-[#56423d]">
                      <span
                        className={`font-bold ${
                          getBuilderShortTag(project.builder) === '주니어 빌더'
                            ? 'text-[#41594c]'
                            : 'text-[#92361e]'
                        }`}
                      >
                        #{getBuilderShortTag(project.builder)}
                      </span>
                      {project.tags.map((tag) => (
                        <span key={tag}> · #{tag}</span>
                      ))}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      현재 상태 & 공개 링크
                    </dt>
                    <dd className="mt-1 space-y-1">
                      <p className="font-medium text-[#41594c]">{project.status}</p>
                      {project.link.trim() ? (
                        <div className="space-y-1">
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[#92361e] hover:underline break-all"
                          >
                            <span>{project.link}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                          </a>
                          {project.pendingUrl && (
                            <p className="font-mono text-[11px] text-[#56423d] break-all">
                              단축 주소: {project.pendingUrl}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="inline-flex items-center gap-1.5 text-[#735b20]">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span>{project.linkNote || '실사용 중이라 배포 주소는 비공개입니다'}</span>
                        </p>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between border-t border-[#dfd9cb] pt-3 font-mono text-[10px] text-[#56423d]">
                  <span>ARCHIVE INDEX</span>
                  <span>SPEC #{project.number}</span>
                </div>
              </aside>
            </div>
          </section>
        </div>

        {/* Bottom Utility Footer (Sticky Mobile Thumb Zone) */}
        <div className="flex items-center justify-between gap-3 border-t border-[#dfd9cb] bg-[#f4f0e8] px-4 sm:px-8 py-3 pb-safe shrink-0">
          <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] text-[#56423d]">
            <span>FAMILY MAKER SPECIFICATION SHEET</span>
            <span className="text-[#c8bdb7]" aria-hidden="true">
              |
            </span>
            <span>ESC 또는 바깥 클릭으로 닫기</span>
          </div>

          <div className="flex w-full sm:w-auto items-center justify-end gap-2">
            {project.link.trim() && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#92361e] px-4 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap"
              >
                <span>앱 열기</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors shrink-0 ${
                project.link.trim()
                  ? 'border border-[#dfd9cb] bg-[#ffffff] text-[#1c1b19] hover:bg-[#ece7e3]'
                  : 'flex-1 sm:flex-initial bg-[#92361e] text-[#fdf8f5] hover:bg-[#b24d33]'
              }`}
            >
              확인 완료
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
