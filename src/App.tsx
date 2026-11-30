import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Lock,
  Share2,
  Wrench,
} from 'lucide-react';
import { AppMiniLogo } from './components/AppMiniLogo';
import { CardVisualBanner } from './components/CardVisualBanner';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ScreenshotLightboxModal } from './components/ScreenshotLightboxModal';
import {
  INITIAL_PROJECTS,
  ManagedProject,
  PORTFOLIO_BRAND,
  PortfolioProject,
  ProjectScreenshot,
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
import {
  FILTER_OPTIONS,
  FilterOption,
  getBuilderShortTag,
  matchesFilter,
} from './utils/showcaseFilters';

const AdminConsoleModal = lazy(() => import('./components/AdminConsoleModal'));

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
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center -space-x-2 shrink-0">
                      <img
                        src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                        alt="수석 빌더 캐릭터"
                        className="h-7 w-7 rounded-full object-cover ring-2 ring-[#fdfcf9]"
                      />
                      <img
                        src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                        alt="주니어 빌더 캐릭터"
                        className="h-7 w-7 rounded-full object-cover ring-2 ring-[#fdfcf9]"
                      />
                    </div>
                    <p className="font-mono text-[10px] sm:text-[11px] font-medium tracking-widest text-[#92361e]">
                      FAMILY MAKER BOOK · 2026
                    </p>
                  </div>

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
                      <div className="flex items-center gap-2 min-w-0">
                        {selectedFilter === '주니어 빌더' ? (
                          <img
                            src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                            alt="주니어 빌더"
                            className="h-6 w-6 rounded-full object-cover shrink-0"
                          />
                        ) : selectedFilter === '수석 빌더' ? (
                          <img
                            src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                            alt="수석 빌더"
                            className="h-6 w-6 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="flex items-center -space-x-1.5 shrink-0">
                            <img
                              src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                              alt="수석 빌더"
                              className="h-5 w-5 rounded-full object-cover ring-1 ring-white"
                            />
                            <img
                              src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                              alt="주니어 빌더"
                              className="h-5 w-5 rounded-full object-cover ring-1 ring-white"
                            />
                          </div>
                        )}
                        <span className="truncate text-[13px] font-bold text-[#1c1b19]">
                          {selectedFilter === '주니어 빌더'
                            ? '주니어 빌더 작품 목록'
                            : `${selectedFilter} 작품 목록`}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-bold tabular-nums text-[#92361e] shrink-0">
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
                <div className="flex items-center gap-3">
                  {selectedFilter === '주니어 빌더' ? (
                    <img
                      src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                      alt="주니어 빌더"
                      className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover shadow-xs shrink-0"
                    />
                  ) : selectedFilter === '수석 빌더' ? (
                    <img
                      src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                      alt="수석 빌더"
                      className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover shadow-xs shrink-0"
                    />
                  ) : (
                    <div className="flex items-center -space-x-2 shrink-0">
                      <img
                        src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                        alt="수석 빌더"
                        className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover ring-2 ring-[#fdf8f5]"
                      />
                      <img
                        src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                        alt="주니어 빌더"
                        className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover ring-2 ring-[#fdf8f5]"
                      />
                    </div>
                  )}
                  <div>
                    <p className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-[#92361e]">
                      {selectedFilter === '주니어 빌더'
                        ? 'JUNIOR BUILDER SHOWCASE'
                        : 'ARTIFACTS CATALOG'}
                    </p>
                    <h2 className="mt-0.5 text-2xl sm:text-[34px] font-bold tracking-tight text-[#1c1b19]">
                      {selectedFilter === '주니어 빌더' ? '내가 만든 것들' : '만든 것들'}
                      <span className="text-[#92361e]">.</span>
                    </h2>
                  </div>
                </div>
                <p className="mt-2 text-[13px] sm:text-sm text-[#56423d]">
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
                                  className={`inline-flex items-center gap-1 font-semibold ${
                                    isJuniorMade ? 'text-[#41594c]' : 'text-[#92361e]'
                                  }`}
                                >
                                  <img
                                    src={
                                      isJuniorMade
                                        ? PORTFOLIO_BRAND.builders[1].avatarUrl
                                        : PORTFOLIO_BRAND.builders[0].avatarUrl
                                    }
                                    alt=""
                                    className="h-4 w-4 rounded-full object-cover shrink-0"
                                  />
                                  <span>{builderShortTag}</span>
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

                <div className="rounded-xl border border-[#e6e2de] bg-[#f2ede9] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block font-mono text-[10px] tracking-wider text-[#56423d]">
                        TEAM COMPOSITION
                      </span>
                      <p className="mt-1 text-base font-bold text-[#1c1b19]">
                        Lead & Junior Builders
                      </p>
                    </div>
                    <div className="flex items-center -space-x-2 shrink-0">
                      <img
                        src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                        alt="수석 빌더"
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-[#f2ede9]"
                      />
                      <img
                        src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                        alt="주니어 빌더"
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-[#f2ede9]"
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#56423d]">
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
                      className="flex flex-col justify-between rounded-2xl border border-[#e6e2de] bg-[#ffffff] p-5 sm:p-6 shadow-[0_2px_10px_rgba(28,27,25,0.04)]"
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

                        <div className="mt-4 flex items-center gap-4">
                          <img
                            src={b.avatarUrl}
                            alt={`${b.roleKo} 캐릭터 프로필`}
                            className="h-16 w-16 shrink-0 rounded-full object-cover shadow-[0_4px_12px_rgba(28,27,25,0.1)] ring-2 ring-[#f2ede9]"
                          />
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

      {/* Private Integrated Management Console Modal (/apps) - Lazy Loaded */}
      {consoleOpen && currentUser && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/65 backdrop-blur-sm p-4">
              <div className="rounded-xl border border-[#dfd9cb] bg-[#fdfcf9] px-6 py-4 text-xs font-mono text-[#56423d] shadow-lg">
                통합 관리 콘솔 불러오는 중...
              </div>
            </div>
          }
        >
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
        </Suspense>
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
        <ScreenshotLightboxModal
          shot={lightboxShot}
          onClose={() => setLightboxShot(null)}
        />
      )}
    </div>
  );
}
