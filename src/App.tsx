import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Check,
  Lock,
  Share2,
} from 'lucide-react';
import { BuildersEthosSection } from './components/BuildersEthosSection';
import { HeroArchiveSection } from './components/HeroArchiveSection';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ScreenshotLightboxModal } from './components/ScreenshotLightboxModal';
import { ShowcaseCatalogSection } from './components/ShowcaseCatalogSection';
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
import { subscribeAccountRecords } from './services/accountRepository';
import { AccountRecord } from './utils/accountDirectory';
import { buildRootShareUrl, shareLinkWithFallback } from './utils/shareUtils';
import {
  FILTER_OPTIONS,
  FilterOption,
  matchesFilter,
  matchesSearchQuery,
} from './utils/showcaseFilters';

const DEFAULT_DOCUMENT_TITLE = '온가족 메이커북 (Family Maker Book) — 불편함을 직접 도구로';

const AdminConsoleModal = lazy(() => import('./components/AdminConsoleModal'));

export default function App() {
  const [showcaseProjects, setShowcaseProjects] = useState<PortfolioProject[]>(() =>
    sortProjectsChronologically(
      INITIAL_PROJECTS.filter((p) => p.isPublished !== false).map(sanitizePublicProject)
    )
  );
  const [privateProjects, setPrivateProjects] = useState<ManagedProject[]>([]);
  const [accountRecords, setAccountRecords] = useState<AccountRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState<SyncReport | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncedUidRef = useRef<string | null>(null);
  const syncInFlightRef = useRef(false);

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('주니어 빌더');
  const [searchQuery, setSearchQuery] = useState('');
  const initialDeepLinkId = useMemo(() => {
    const raw = new URLSearchParams(window.location.search).get('app')?.trim() || '';
    return /^[a-zA-Z0-9_-]{1,128}$/.test(raw) ? raw : '';
  }, []);
  const deepLinkHandledRef = useRef(false);
  const [detailProject, setDetailProject] = useState<PortfolioProject | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    shots: ProjectScreenshot[];
    index: number;
    projectTitle: string;
  } | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const runSafeSync = useCallback(async (user: User) => {
    if (syncInFlightRef.current) return;
    syncInFlightRef.current = true;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const report = await syncAndRecoverAppsOnLogin(user);
      setSyncReport(report);
      if (report.errors.length === 1) {
        setSyncError(`일부 앱 동기화 중 오류가 발생했습니다: ${report.errors[0]}`);
      } else if (report.errors.length > 1) {
        setSyncError(
          `총 ${report.errors.length}건의 앱 동기화 오류가 발생했습니다 (첫 오류: ${report.errors[0]})`
        );
      }
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Firestore 동기화 중 오류가 발생했습니다.'
      );
    } finally {
      syncInFlightRef.current = false;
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

  // Auth listener & private /apps + /accounts subscription
  useEffect(() => {
    let unsubPrivate: (() => void) | null = null;
    let unsubAccounts: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (unsubPrivate) {
        unsubPrivate();
        unsubPrivate = null;
      }
      if (unsubAccounts) {
        unsubAccounts();
        unsubAccounts = null;
      }

      if (user) {
        if (user.emailVerified) {
          unsubPrivate = subscribePrivateApps(user, (appsList) => {
            setPrivateProjects(appsList);
          });
        }

        if (isAdminUser(user)) {
          unsubAccounts = subscribeAccountRecords(user, (accountsList) => {
            setAccountRecords(accountsList);
          });
          if (syncedUidRef.current !== user.uid) {
            syncedUidRef.current = user.uid;
            void runSafeSync(user);
          }
        } else {
          setAccountRecords([]);
        }
      } else {
        syncedUidRef.current = null;
        setPrivateProjects([]);
        setAccountRecords([]);
        setSyncError(null);
        setConsoleOpen(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubPrivate) unsubPrivate();
      if (unsubAccounts) unsubAccounts();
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
      if (
        isAdminUser(currentUser) &&
        syncedUidRef.current !== currentUser.uid &&
        !syncInFlightRef.current
      ) {
        syncedUidRef.current = currentUser.uid;
        void runSafeSync(currentUser);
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
  }, [currentUser, runSafeSync]);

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

  const tabFilteredProjects = useMemo(() => {
    return projects.filter((p) => matchesFilter(p, selectedFilter));
  }, [projects, selectedFilter]);

  const filteredProjects = useMemo(() => {
    return tabFilteredProjects.filter((p) => matchesSearchQuery(p, searchQuery));
  }, [tabFilteredProjects, searchQuery]);

  const hasOtherTabMatches = useMemo(() => {
    if (!searchQuery.trim()) return false;
    return projects.some((p) => matchesSearchQuery(p, searchQuery));
  }, [projects, searchQuery]);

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

  // Auto-open matching public app when visiting with ?app=<id>
  useEffect(() => {
    if (!initialDeepLinkId || deepLinkHandledRef.current) return;
    const match = projects.find((p) => p.id === initialDeepLinkId);
    if (match) {
      deepLinkHandledRef.current = true;
      setDetailProject(match);
    }
  }, [initialDeepLinkId, projects]);

  // Keep ?app=<id> query synchronized with open detail modal without page reload
  useEffect(() => {
    const url = new URL(window.location.href);
    if (detailProject) {
      if (url.searchParams.get('app') !== detailProject.id) {
        url.searchParams.set('app', detailProject.id);
        window.history.replaceState({}, '', url.toString());
      }
    } else if ((!initialDeepLinkId || deepLinkHandledRef.current) && url.searchParams.has('app')) {
      url.searchParams.delete('app');
      window.history.replaceState({}, '', url.toString());
    }
  }, [detailProject, initialDeepLinkId]);

  // Dynamically update browser tab title when viewing an individual project sheet
  useEffect(() => {
    document.title = detailProject
      ? `${detailProject.name} — ${PORTFOLIO_BRAND.koName}`
      : DEFAULT_DOCUMENT_TITLE;
  }, [detailProject]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxState) {
          setLightboxState(null);
        } else if (detailProject) {
          setDetailProject(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxState, detailProject]);

  const handleCopyShareLink = async () => {
    const outcome = await shareLinkWithFallback({
      title: `${PORTFOLIO_BRAND.koName} (${PORTFOLIO_BRAND.enName})`,
      text: '주니어 빌더와 수석 빌더가 직접 만든 앱과 게임을 만나보세요.',
      url: buildRootShareUrl(),
    });
    if (outcome !== 'cancelled') {
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    }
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
                  <span>Firebase Auth 승인 도메인 설정 열기</span>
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
        <HeroArchiveSection
          selectedFilter={selectedFilter}
          filteredProjects={tabFilteredProjects}
          totalCount={projects.length}
          filterCounts={filterCounts}
          copiedShare={copiedShare}
          onSelectFilter={setSelectedFilter}
          onOpenDetail={setDetailProject}
          onShareSite={() => void handleCopyShareLink()}
        />

        <ShowcaseCatalogSection
          selectedFilter={selectedFilter}
          searchQuery={searchQuery}
          hasOtherTabMatches={hasOtherTabMatches}
          filteredProjects={filteredProjects}
          filterCounts={filterCounts}
          onSelectFilter={setSelectedFilter}
          onSearchChange={setSearchQuery}
          onOpenDetail={setDetailProject}
        />

        <BuildersEthosSection projects={projects} />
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
            accountRecords={accountRecords}
            syncReport={syncReport}
            syncError={syncError}
            isSyncing={isSyncing}
            onManualSync={handleManualSync}
            onClearSyncError={() => setSyncError(null)}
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
          isLightboxOpen={Boolean(lightboxState)}
          onClose={() => setDetailProject(null)}
          onZoomScreenshot={(shots, index) =>
            setLightboxState({ shots, index, projectTitle: detailProject.name })
          }
        />
      )}

      {/* Fullscreen Lightbox for Screenshots (Supports Scrolling Tall Captures & Carousel Navigation) */}
      {lightboxState && (
        <ScreenshotLightboxModal
          shots={lightboxState.shots}
          initialIndex={lightboxState.index}
          projectTitle={lightboxState.projectTitle}
          onClose={() => setLightboxState(null)}
        />
      )}
    </div>
  );
}
