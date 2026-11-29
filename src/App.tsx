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
import {
  INITIAL_PROJECTS,
  ManagedProject,
  PORTFOLIO_BRAND,
  PortfolioProject,
  ProjectScreenshot,
  ProjectTheme,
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
  '전체',
  '수석 빌더',
  '주니어 빌더',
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

function getFigureCodeRange(projectNumber: string, count: number): string {
  if (count <= 0) return `FIG ${projectNumber}`;
  if (count === 1) return `FIG ${projectNumber}.A`;
  const lastLetter = String.fromCharCode(64 + Math.min(count, 26));
  return `FIG ${projectNumber}.A — ${projectNumber}.${lastLetter}`;
}

function CardVisualBanner({
  project,
  onOpenDetail,
}: {
  project: PortfolioProject;
  onOpenDetail: () => void;
}) {
  const shots = project.screenshots;
  const figRange = getFigureCodeRange(project.number, shots.length);

  const themeStyles: Record<
    ProjectTheme,
    { bg: string; text: string; muted: string; border: string; badge: string }
  > = {
    study: {
      bg: 'bg-[#f6f1e9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
      badge: 'border-[#dfd9cb] bg-[#ffffff]/90 text-[#41594c]',
    },
    market: {
      bg: 'bg-[#edf2ee]',
      text: 'text-[#182722]',
      muted: 'text-[#41594c]',
      border: 'border-[#d4dfd7]',
      badge: 'border-[#c5d6ca] bg-[#ffffff]/90 text-[#41594c]',
    },
    zami: {
      bg: 'bg-[#171614]',
      text: 'text-[#fdf8f5]',
      muted: 'text-[#cfc6b6]',
      border: 'border-[#33302b]',
      badge: 'border-[#c4924c]/40 bg-[#24211c]/90 text-[#fedc94]',
    },
    pdf: {
      bg: 'bg-[#eee9e2]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e2dcd2]',
      badge: 'border-[#dfd9cb] bg-[#ffffff]/90 text-[#92361e]',
    },
    edu: {
      bg: 'bg-[#eef4ff]',
      text: 'text-[#152238]',
      muted: 'text-[#3f5885]',
      border: 'border-[#cfe0ff]',
      badge: 'border-[#bdd3ff] bg-[#ffffff]/90 text-[#1d4ed8]',
    },
    family: {
      bg: 'bg-[#f2ede9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
      badge: 'border-[#dfd9cb] bg-[#ffffff]/90 text-[#1c1b19]',
    },
  };

  const t = themeStyles[project.theme] ?? themeStyles.study;

  if (shots.length > 0) {
    const centerShot = shots[0];
    const leftShot = shots[1];
    const rightShot = shots[4] || shots[2];
    const isDesktopShowcase =
      project.theme === 'market' ||
      project.theme === 'zami' ||
      project.theme === 'pdf' ||
      project.theme === 'family' ||
      project.filterGroup === 'Windows 앱' ||
      shots.some((s) => s.layout === 'tall-desktop') ||
      !shots.some((s) => s.layout === 'tall-mobile');

    return (
      <button
        type="button"
        onClick={onOpenDetail}
        className={`group relative flex h-64 w-full flex-col justify-between overflow-hidden border-b p-4 text-left ${t.bg} ${t.border} ${t.text}`}
      >
        {/* Top Specimen Index Strip */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider">
            <span className={`rounded-xs border px-2 py-0.5 font-bold ${t.badge}`}>
              스크린샷 {shots.length}장 수록
            </span>
            <span className={`hidden sm:inline ${t.muted}`}>{figRange}</span>
          </div>
          <span className={`font-mono text-[10px] tracking-wider ${t.muted}`}>
            {project.category}
          </span>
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

        {/* Bottom Caption Strip */}
        <div className={`relative z-10 flex items-center justify-between pt-2 text-[11px] ${t.muted}`}>
          <span className="font-mono">{project.type}</span>
          <span
            className={`font-semibold transition-colors ${
              project.theme === 'zami'
                ? 'text-[#fedc94] group-hover:text-white'
                : 'text-[#1c1b19] group-hover:text-[#92361e]'
            }`}
          >
            실제 화면 {shots.length}장 보기 →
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
    sortProjectsChronologically(INITIAL_PROJECTS.filter((p) => p.isPublished !== false))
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

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('전체');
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
    if (privateProjects.length === 0) return showcaseProjects;
    const unpublishedIds = new Set(
      privateProjects.filter((p) => p.isPublished === false).map((p) => p.id)
    );
    if (unpublishedIds.size === 0) return showcaseProjects;
    return showcaseProjects.filter((p) => !unpublishedIds.has(p.id));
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
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e6e2de] bg-[#fdf8f5]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 sm:h-20 max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          {/* Zone 1: Brand Mark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#1c1b19] whitespace-nowrap shrink-0 hover:text-[#92361e] transition-colors"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#92361e] text-[#fdf8f5]">
              <Bookmark className="h-4 w-4" />
            </span>
            <span>{PORTFOLIO_BRAND.koName}</span>
          </a>

          {/* Zone 2: Clean Typography Nav Links */}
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

          {/* Zone 3: Always-Visible Integrated Management Console Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleOpenConsole()}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-sm bg-[#1c1b19] px-4 text-xs sm:text-sm font-semibold text-[#fdf8f5] hover:bg-[#92361e] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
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
        {/* SECTION 1: HERO ARCHIVE COVER */}
        <section className="w-full border-b border-[#e6e2de] bg-[#fdfcf9]">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
              {/* Left Editorial Narrative (7 cols) */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-widest text-[#56423d]">
                    <span>FAMILY MAKER BOOK · 2026</span>
                    <span className="text-[#c8bdb7]" aria-hidden="true">
                      /
                    </span>
                    <span className="tabular-nums text-[#8a726c]">ARCHIVE DOC #001</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#1c1b19] leading-[1.16] text-balance">
                    불편함을 발견하면,
                    <br />
                    <span className="font-serif italic font-normal text-[#92361e]">
                      직접 도구로 만듭니다.
                    </span>
                  </h1>

                  <p className="max-w-2xl text-base sm:text-[17px] leading-relaxed text-[#56423d]">
                    수석 빌더(Lead Builder)와 주니어 빌더(Junior Builder)가 명리 명반 연구, 학업
                    성취도 진단(내점수면), Windows 문서 변환 도구, 기업 소개·필터 관리 웹 앱 등
                    일상과 현장의 도구를 직접 만들고 다듬어 기록하는 <strong>온가족 메이커북</strong>{' '}
                    아카이브입니다.
                  </p>
                </div>

                <div className="border-t border-[#e6e2de] pt-6 flex flex-wrap items-center gap-6">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#92361e] px-5 py-3 text-sm font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap"
                  >
                    <span>만든 것 둘러보기</span>
                    <ArrowDown className="h-4 w-4" />
                  </a>

                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      CHRONICLE RECORD
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#1c1b19] mt-0.5">
                      2026.10.06 — 현재 · {projects.length}개 프로젝트 기록
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Workshop Flow Specimen Sheet (5 cols) */}
              <div className="lg:col-span-5 flex">
                <div className="flex w-full flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-5 sm:p-6 shadow-[0_2px_8px_rgba(28,27,25,0.04)]">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#e6e2de] pb-2.5 font-mono text-[11px]">
                      <span className="text-[#56423d]">SPECIMEN NO. ARCH-26</span>
                      <span className="font-bold tracking-wider text-[#41594c]">
                        WORKSHOP FLOW
                      </span>
                    </div>

                    {/* 3-Phase Flow */}
                    <div className="mt-4 flex items-center justify-between gap-1.5 sm:gap-2 text-center">
                      <div className="flex-1 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] px-2 py-2.5">
                        <span className="block font-mono text-[10px] font-bold text-[#92361e]">
                          PHASE 01
                        </span>
                        <span className="mt-0.5 block text-sm font-bold text-[#1c1b19]">
                          관찰
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[#56423d]">
                          식탁의 대화
                        </span>
                      </div>

                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#8a726c]"
                        aria-hidden="true"
                      />

                      <div className="flex-1 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] px-2 py-2.5">
                        <span className="block font-mono text-[10px] font-bold text-[#41594c]">
                          PHASE 02
                        </span>
                        <span className="mt-0.5 block text-sm font-bold text-[#1c1b19]">
                          만들기
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[#56423d]">
                          필요 기능 구현
                        </span>
                      </div>

                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#8a726c]"
                        aria-hidden="true"
                      />

                      <div className="flex-1 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] px-2 py-2.5">
                        <span className="block font-mono text-[10px] font-bold text-[#735b20]">
                          PHASE 03
                        </span>
                        <span className="mt-0.5 block text-sm font-bold text-[#1c1b19]">
                          고치기
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[#56423d]">
                          매일의 피드백
                        </span>
                      </div>
                    </div>

                    {/* Registered Tools Ledger */}
                    <div className="mt-4 rounded-sm border border-[#e6e2de] bg-[#f8f3ef]/70 p-3.5">
                      <div className="mb-2 flex items-center justify-between border-b border-[#e6e2de] pb-1.5 font-mono text-[10px] text-[#56423d]">
                        <span>REGISTERED TOOLS</span>
                        <span className="tabular-nums">{projects.length} ARTIFACTS</span>
                      </div>

                      <ul className="divide-y divide-[#e6e2de] text-xs">
                        {projects.map((p) => (
                          <li key={p.id}>
                            <button
                              type="button"
                              onClick={() => setDetailProject(p)}
                              className="group flex w-full items-center justify-between gap-2 py-2 text-left transition-colors hover:text-[#92361e]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="font-mono text-[11px] font-bold tabular-nums text-[#92361e]">
                                  {p.number}
                                </span>
                                <span className="truncate font-semibold text-[#1c1b19] group-hover:text-[#92361e]">
                                  {p.name}
                                </span>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#56423d]">
                                {getBuilderShortTag(p.builder)} · {p.startedAt}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#e6e2de] pt-2.5 font-mono text-[10px] text-[#56423d]">
                    <span>FAMILY DAILY UTILITY</span>
                    <span className="font-bold text-[#41594c]">
                      01 — {String(projects.length).padStart(2, '0')} INDEXED
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: BUILT TOOLS CATALOG (#projects) */}
        <section id="projects" className="w-full scroll-mt-20 bg-[#fdf8f5]">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-14 sm:py-18 space-y-10">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between border-b border-[#e6e2de] pb-6">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                  SECTION 02 / ARTIFACTS
                </p>
                <h2 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-[#1c1b19]">
                  만든 것들<span className="text-[#92361e]">.</span>
                </h2>
                <p className="mt-1.5 text-sm sm:text-[15px] text-[#56423d]">
                  제작 시작일 순으로 실제 사용 중인 앱과 다듬고 있는 프로젝트를 소개합니다.
                </p>
              </div>

              {/* Interactive Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {FILTER_OPTIONS.map((group) => {
                  const isActive = selectedFilter === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setSelectedFilter(group)}
                      className={`rounded-sm border px-3 py-1.5 font-mono text-xs tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'border-[#92361e] bg-[#92361e] font-bold text-[#fdf8f5]'
                          : 'border-[#e6e2de] bg-[#f8f3ef] text-[#56423d] hover:bg-[#f2ede9] hover:text-[#1c1b19]'
                      }`}
                    >
                      {group} ({filterCounts[group]})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="rounded-sm border border-dashed border-[#d6c9c2] bg-[#ffffff] p-12 text-center">
                <p className="text-sm font-semibold text-[#1c1b19]">
                  &lsquo;{selectedFilter}&rsquo; 분류로 등록된 프로젝트가 아직 없습니다.
                </p>
                <p className="mt-1.5 text-xs text-[#56423d]">
                  선택하신 분류에 해당하는 프로젝트가 아직 등록되지 않았습니다.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredProjects.map((project) => {
                  const hasConfirmedLink = Boolean(project.link.trim());
                  const builderShortTag = getBuilderShortTag(project.builder);
                  const isJuniorMade = builderShortTag === '주니어 빌더';

                  return (
                    <article
                      key={project.id}
                      className="flex flex-col overflow-hidden rounded-sm border border-[#e6e2de] bg-[#ffffff] shadow-[0_1px_4px_rgba(28,27,25,0.04)] transition-colors hover:border-[#cfc4be]"
                    >
                      <CardVisualBanner
                        project={project}
                        onOpenDetail={() => setDetailProject(project)}
                      />

                      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                        <div className="space-y-3">
                          {/* Builder Tag & Status Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#41594c]">{project.status}</span>
                            <span
                              className={`rounded-xs border px-2 py-0.5 font-mono text-[11px] font-bold whitespace-nowrap ${
                                isJuniorMade
                                  ? 'border-[#41594c]/30 bg-[#eef5f0] text-[#41594c]'
                                  : 'border-[#92361e]/30 bg-[#fdf3ef] text-[#92361e]'
                              }`}
                            >
                              {builderShortTag} 제작
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setDetailProject(project)}
                            className="block text-left group"
                          >
                            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1c1b19] group-hover:text-[#92361e] transition-colors">
                              <span className="font-mono text-lg text-[#92361e] mr-1.5">
                                {project.number}
                              </span>
                              <span className="text-[#c8bdb7] mr-1.5" aria-hidden="true">
                                ·
                              </span>
                              {project.name}
                            </h3>
                          </button>

                          <p className="text-sm leading-relaxed text-[#38342e]">
                            {project.summary}
                          </p>

                          <p className="text-xs leading-relaxed text-[#56423d]">
                            {project.purpose}
                          </p>

                          {/* Project Tags Row */}
                          {project.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 font-mono text-[11px] text-[#56423d]">
                              <span
                                className={`font-bold ${
                                  isJuniorMade ? 'text-[#41594c]' : 'text-[#92361e]'
                                }`}
                              >
                                #{builderShortTag}
                              </span>
                              {project.tags.map((tag) => (
                                <span key={tag} className="inline-flex items-center gap-2">
                                  <span className="text-[#c8bdb7]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>#{tag}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Technical Tooling Spec Bar */}
                          {project.tools.length > 0 && (
                            <div className="flex items-center gap-2 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] px-3 py-2 font-mono text-[11px]">
                              <span className="shrink-0 font-bold text-[#56423d]">
                                활용 도구 |
                              </span>
                              <span className="truncate text-[#1c1b19]">
                                {project.tools.join(' · ')}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Card Footer */}
                        <div className="space-y-3 border-t border-[#e6e2de] pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[#56423d]">
                            <span>
                              시작{' '}
                              <strong className="font-bold text-[#1c1b19]">
                                {project.startedAt || '확인 필요'}
                              </strong>
                            </span>
                            <span>
                              최근 수정{' '}
                              <strong className="font-bold text-[#1c1b19]">
                                {project.updatedAt || '확인 필요'}
                              </strong>
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            {hasConfirmedLink ? (
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-sm bg-[#92361e] px-3 py-1.5 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap"
                              >
                                <span>라이브 방문</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            ) : (
                              <span className="font-mono text-[11px] text-[#735b20]">
                                {project.linkNote || '공개 주소 확인 필요'}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => setDetailProject(project)}
                              className="inline-flex items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ece7e3] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:bg-[#e6e2de] transition-colors whitespace-nowrap shrink-0"
                            >
                              <span>
                                {project.screenshots.length > 0
                                  ? `화면 ${project.screenshots.length}장 · 상세 보기`
                                  : '상세 보기'}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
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
                        ...juniorApps.map((p) => `${p.name} (단독 제작)`),
                        '공부통장 실사용 및 피드백 참여',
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
                            {isLead ? 'BUILD & ARCHITECTURE' : 'FIRST APP LIVE'}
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

      {/* Quiet Archival Footer */}
      <footer className="border-t border-[#e6e2de] bg-[#f2ede9]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-8 flex flex-col gap-5">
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
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 font-mono text-xs font-bold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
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
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ece7e3] px-3 py-1.5 font-mono text-xs font-bold text-[#1c1b19] hover:bg-[#e6e2de] transition-colors whitespace-nowrap shrink-0"
              >
                <span>위로</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#e6e2de] pt-4 font-mono text-[11px] text-[#56423d]">
            <span>© 2026 {PORTFOLIO_BRAND.enName}. Built for daily family life.</span>
            <span>ALIAS: familymakerbook · DOCUMENT REF: FMB-SPEC-2026</span>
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/65 backdrop-blur-sm p-3 sm:p-6 lg:p-8"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[1160px] flex-col overflow-hidden rounded-lg border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-[0_20px_50px_rgba(23,22,20,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Specimen Sheet Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#dfd9cb] bg-[#fdfcf9] px-5 sm:px-8 py-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 bg-[#ece7e3] px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#56423d]">
              SPEC NO. {project.number}
            </span>
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h2 className="truncate text-lg sm:text-xl font-bold text-[#1c1b19]">
                {project.name}
              </h2>
              <span className="hidden md:inline shrink-0 font-mono text-xs text-[#56423d]">
                / {project.type}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeShot && (
              <button
                type="button"
                onClick={() => onZoomScreenshot(activeShot)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#e6e2de] bg-[#f2ede9] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:bg-[#e6e2de] transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">크게 보기</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#f2ede9] text-[#56423d] hover:bg-[#ffdad6] hover:text-[#93000a] transition-colors"
              aria-label="모달 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Upper Drafting Grid Viewer Stage */}
          {activeShot ? (
            <section className="relative flex flex-col items-center border-b border-[#e6e2de] bg-[#f7f4ee] px-4 sm:px-8 pt-6 pb-7 overflow-hidden">
              <div
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  backgroundImage: 'radial-gradient(#dfd9cb 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              />

              {/* Screen Tab Switcher */}
              {shots.length > 1 && (
                <div className="relative z-10 w-full max-w-4xl overflow-x-auto pb-2">
                  <div className="mx-auto flex w-max items-center gap-1.5 rounded-sm bg-[#ede8df]/90 p-1">
                    {shots.map((s, idx) => {
                      const active = idx === safeIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setShotIdx(idx)}
                          className={`rounded-xs px-3 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors ${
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
              <div className="relative z-10 mt-4 flex w-full max-w-4xl items-center justify-between gap-2 sm:gap-5">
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
                        <p className="text-[#735b20]">{project.linkNote}</p>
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

        {/* Bottom Utility Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-[#dfd9cb] bg-[#f4f0e8] px-5 sm:px-8 py-3.5 shrink-0">
          <div className="flex items-center gap-3 font-mono text-[11px] text-[#56423d]">
            <span>FAMILY MAKER SPECIFICATION SHEET</span>
            <span className="hidden sm:inline text-[#c8bdb7]" aria-hidden="true">
              |
            </span>
            <span className="hidden sm:inline">ESC 또는 바깥 클릭으로 닫기</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm bg-[#92361e] px-4 py-1.5 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors shrink-0"
          >
            확인 완료
          </button>
        </div>
      </div>
    </div>
  );
}
