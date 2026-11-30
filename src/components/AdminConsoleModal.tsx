import { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  ExternalLink,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ManagedProject } from '../data/projects';
import {
  buildAllAiContextText,
  buildAiContextText,
  deleteManagedProject,
  isAdminUser,
  saveManagedProject,
  SyncReport,
} from '../services/projectRepository';
import {
  createBlankProject,
  getPlatformAccountRows,
  getSafeDeployUrl,
  PLATFORM_FILTERS,
  PlatformFilter,
  renderTextWithClickableUrls,
} from '../utils/adminHelpers';
import { ProjectEditFormModal } from './ProjectEditFormModal';

interface AdminConsoleModalProps {
  user: User;
  projects: ManagedProject[];
  syncReport: SyncReport | null;
  syncError?: string | null;
  isSyncing: boolean;
  onManualSync: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  onClose: () => void;
}

export function AdminConsoleModal({
  user,
  projects,
  syncReport,
  syncError,
  isSyncing,
  onManualSync,
  onSignOut,
  onSwitchAccount,
  onClose,
}: AdminConsoleModalProps) {
  const isAdmin = isAdminUser(user);

  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('전체');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const [inspectProject, setInspectProject] = useState<ManagedProject | null>(null);
  const [editingProject, setEditingProject] = useState<ManagedProject | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [consoleError, setConsoleError] = useState<string | null>(null);
  const [showVercelGuide, setShowVercelGuide] = useState(false);

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.isPublished !== false).length;
    const junior = projects.filter(
      (p) =>
        p.filterGroup === '주니어 빌더' ||
        p.creator !== 'me' ||
        p.builder.includes('주니어')
    ).length;
    return {
      total: projects.length,
      published,
      hidden: projects.length - published,
      junior,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (platformFilter === '주니어 빌더') {
        const isJunior =
          p.filterGroup === '주니어 빌더' ||
          p.creator !== 'me' ||
          p.builder.includes('주니어');
        if (!isJunior) return false;
      } else if (platformFilter !== '전체') {
        if ((p.publishPlatform || '').toLowerCase() !== platformFilter.toLowerCase()) {
          return false;
        }
      }

      if (!q) return true;
      const haystack = [
        p.number,
        p.id,
        p.name,
        p.builder,
        p.filterGroup,
        p.publishPlatform,
        p.aiStudioAccount,
        p.githubAccount,
        p.vercelAccount,
        p.firebaseAccount,
        p.googleAccount,
        p.phoneNumber,
        p.githubRepo,
        p.vercelProject,
        p.firebaseProjectId,
        p.architectureNote,
        p.tools.join(' '),
        p.tags.join(' '),
        p.summary,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, searchQuery, platformFilter]);

  const copyText = async (text: string, markId: string | 'ALL') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (markId === 'ALL') {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    } else {
      setCopiedId(markId);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleOpenNew = () => {
    const nextNum = String(projects.length + 1).padStart(2, '0');
    setEditingProject(createBlankProject(nextNum));
    setIsCreatingNew(true);
    setConsoleError(null);
  };

  const handleOpenEdit = (project: ManagedProject) => {
    setEditingProject({ ...project });
    setIsCreatingNew(false);
    setInspectProject(null);
    setConsoleError(null);
  };

  const handleSave = async (draft: ManagedProject) => {
    setBusyAction(true);
    setConsoleError(null);
    try {
      const existingMatch = isCreatingNew
        ? null
        : projects.find((p) => p.id === draft.id) || null;
      await saveManagedProject(draft, user, existingMatch);
      setEditingProject(null);
      setIsCreatingNew(false);
    } catch (err) {
      setConsoleError(
        err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleDelete = async (appId: string) => {
    setBusyAction(true);
    setConsoleError(null);
    try {
      await deleteManagedProject(appId);
      setConfirmDeleteId(null);
      if (inspectProject?.id === appId) setInspectProject(null);
    } catch (err) {
      setConsoleError(
        err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/70 p-2 sm:p-4 lg:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-[1280px] min-w-0 flex-col overflow-hidden rounded-lg border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-2xl [word-break:keep-all]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Console Header */}
        <div className="flex flex-col gap-3 border-b border-[#dfd9cb] bg-[#f8f3ef] px-4 py-3.5 sm:px-5 sm:py-4 xl:flex-row xl:items-center xl:justify-between shrink-0">
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#1c1b19] text-[#fdf8f5]">
                <Lock className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-[#1c1b19] whitespace-nowrap">
                    통합 관리 콘솔
                  </h2>
                  <span className="rounded-xs border border-[#41594c]/30 bg-[#eef5f0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#41594c] whitespace-nowrap">
                    {isAdmin ? '최고 관리자 · PRIVATE /apps' : 'PRIVATE /apps'}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-[#56423d] break-all">
                  로그인 계정: <strong className="text-[#1c1b19]">{user.email}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d] hover:bg-[#ffdad6] hover:text-[#93000a] transition-colors xl:hidden"
              aria-label="관리 콘솔 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleOpenNew}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#92361e] px-3 py-1.5 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>새 앱 등록</span>
                </button>
                <button
                  type="button"
                  onClick={() => void copyText(buildAllAiContextText(projects), 'ALL')}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedAll ? (
                    <>
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#41594c]" />
                      <span className="text-[#41594c]">전체 컨텍스트 복사됨</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0" />
                      <span>전체 AI 컨텍스트 복사</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void onManualSync()}
                  disabled={isSyncing}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#56423d] hover:text-[#1c1b19] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? '동기화 중...' : '안전 동기화'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowVercelGuide((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    showVercelGuide
                      ? 'border-[#1c1b19] bg-[#1c1b19] text-[#fdf8f5]'
                      : 'border-[#dfd9cb] bg-[#ffffff] text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e]'
                  }`}
                >
                  <span>Vercel 전환 가이드</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ece7e3] px-3 py-1.5 text-xs font-semibold text-[#56423d] hover:text-[#1c1b19] transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>로그아웃</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="hidden xl:flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d] hover:bg-[#ffdad6] hover:text-[#93000a] transition-colors"
              aria-label="관리 콘솔 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Non-admin guard notice */}
        {!isAdmin ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-8 flex items-center justify-center">
            <div className="max-w-md w-full rounded-sm border border-[#e6e2de] bg-[#ffffff] p-5 sm:p-6 text-center space-y-4">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm bg-[#fdf3ef] text-[#92361e]">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#1c1b19]">최고 관리자 계정 확인 필요</h3>
              <p className="text-xs leading-relaxed text-[#56423d]">
                현재 로그인된 계정(<strong className="break-all">{user.email}</strong>)은 비공개 통합 관리 콘솔
                접근 권한이 없습니다. 최고 관리자 계정(<strong>jjong1982@gmail.com</strong>)으로
                다시 로그인해 주세요.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => void onSwitchAccount()}
                  className="rounded-sm bg-[#92361e] px-4 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap"
                >
                  다른 Google 계정으로 로그인
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-[#dfd9cb] bg-[#f8f3ef] px-4 py-2 text-xs font-semibold text-[#1c1b19] hover:bg-[#ece7e3] transition-colors whitespace-nowrap"
                >
                  전시관으로 돌아가기
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Body */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 min-w-0">
            {/* Summary Ledger & Sync Status */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
                <span className="block truncate font-mono text-[10px] text-[#56423d]">TOTAL /apps</span>
                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#1c1b19] whitespace-nowrap">
                  {stats.total}개 앱
                </p>
              </div>
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
                <span className="block truncate font-mono text-[10px] text-[#41594c]">PUBLIC /showcase</span>
                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#41594c] whitespace-nowrap">
                  {stats.published}개 전시 중
                </p>
              </div>
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
                <span className="block truncate font-mono text-[10px] text-[#56423d]">PRIVATE ONLY</span>
                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#735b20] whitespace-nowrap">
                  {stats.hidden}개 비공개
                </p>
              </div>
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
                <span className="block truncate font-mono text-[10px] text-[#41594c]">JUNIOR BUILDER</span>
                <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#1c1b19] whitespace-nowrap">
                  {stats.junior}개 제작
                </p>
              </div>
            </div>

            {/* Firestore Security & Sync Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-sm border border-[#cfe0d5] bg-[#f4f9f6] px-3.5 py-2.5 text-xs text-[#2d4a3a]">
              <div className="flex items-start sm:items-center gap-2 min-w-0">
                <Database className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 text-[#41594c]" />
                <span className="leading-relaxed">
                  <strong>AI Studio · GitHub · Vercel · Firebase</strong> 계정과 ID, 전화번호,
                  아키텍처 메모는 비공개 <strong>/apps</strong>에만 분리 저장되며 공개{' '}
                  <strong>/showcase</strong>에는 노출되지 않습니다.
                </span>
              </div>
              {syncReport &&
                (syncReport.recoveredFromLocal > 0 ||
                  syncReport.seededDefaults > 0 ||
                  syncReport.patchedMetadata > 0) && (
                  <span className="shrink-0 font-mono text-[11px] font-bold text-[#41594c] whitespace-nowrap">
                    동기화 완료 (로컬복구 {syncReport.recoveredFromLocal} · 등록{' '}
                    {syncReport.seededDefaults} · 메타보강 {syncReport.patchedMetadata})
                  </span>
                )}
            </div>

            {/* Inline Vercel Migration Guide Drawer */}
            {showVercelGuide && (
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-[#e6e2de] pb-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[#92361e]">
                      DEPLOYMENT GUIDE · GitHub/Vercel(jjong1982)
                    </span>
                    <h3 className="text-sm font-bold text-[#1c1b19]">
                      온가족 메이커북 GitHub + Vercel 자동 배포 전환 체크리스트
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVercelGuide(false)}
                    className="rounded-xs border border-[#e6e2de] px-2 py-1 font-mono text-[11px] text-[#56423d] hover:text-[#1c1b19]"
                  >
                    닫기
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xs border border-[#e6e2de] bg-[#fdfcf9] p-3 space-y-1">
                    <span className="font-mono text-[10px] font-bold text-[#92361e]">
                      STEP 01 · GitHub 연결
                    </span>
                    <p className="font-semibold text-[#1c1b19]">jjong1982@gmail.com 저장소 연결·푸시</p>
                    <p className="text-[11px] leading-relaxed text-[#56423d]">
                      AI Studio 우측 상단의 <strong>GitHub sync</strong>(또는 ZIP 다운로드 후{' '}
                      <code className="font-mono">git push</code>)로{' '}
                      <code className="font-mono">jjong1982@gmail.com</code> 계정의{' '}
                      <code className="font-mono">family-maker-book</code> 저장소에 올립니다.
                    </p>
                  </div>

                  <div className="rounded-xs border border-[#e6e2de] bg-[#fdfcf9] p-3 space-y-1">
                    <span className="font-mono text-[10px] font-bold text-[#41594c]">
                      STEP 02 · Vercel
                    </span>
                    <p className="font-semibold text-[#1c1b19]">jjong1982@gmail.com Import 배포</p>
                    <p className="text-[11px] leading-relaxed text-[#56423d]">
                      Vercel에서 GitHub 저장소를 Import하면 <code className="font-mono">vercel.json</code>
                      과 Vite 설정(<code className="font-mono">npm run build</code> →{' '}
                      <code className="font-mono">dist</code>)이 자동 인식됩니다. 이후 push마다
                      자동 배포됩니다.
                    </p>
                  </div>

                  <div className="rounded-xs border border-[#e6e2de] bg-[#fdfcf9] p-3 space-y-1.5">
                    <span className="font-mono text-[10px] font-bold text-[#735b20]">
                      STEP 03 · Firebase 도메인 승인
                    </span>
                    <p className="font-semibold text-[#1c1b19]">Google 로그인 허용 도메인 1회 추가</p>
                    <p className="text-[11px] leading-relaxed text-[#56423d]">
                      <code className="font-mono">parksuna278@gmail.com</code>으로 Firebase Auth
                      승인된 도메인에 정확한 도메인{' '}
                      <code className="font-mono">family-maker-book.vercel.app</code> (와일드카드
                      * 불가)를 추가하면 기존 Firestore DB가 그대로 연동됩니다.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <a
                        href="https://console.firebase.google.com/project/ai-studio-applet-webapp-e8181/authentication/settings"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#92361e] hover:underline"
                      >
                        <span>Firebase Auth 설정 열기</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => void copyText('family-maker-book.vercel.app', 'FB_DOMAIN')}
                        className="font-mono text-[10px] text-[#41594c] underline"
                      >
                        {copiedId === 'FB_DOMAIN' ? '도메인 복사됨' : '도메인 복사'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(consoleError || syncError) && (
              <div className="rounded-sm border border-[#e7b4ac] bg-[#fdf3ef] px-4 py-2.5 text-xs text-[#92361e] break-words">
                {consoleError || syncError}
              </div>
            )}

            {/* Search & Platform Filter Bar */}
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative w-full xl:w-80 2xl:w-96 shrink-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a726c]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="앱 이름, 퍼블리쉬 위치, 계정, ID 검색..."
                  className="w-full min-w-0 rounded-sm border border-[#dfd9cb] bg-[#ffffff] py-2 pl-9 pr-3 text-xs leading-normal text-[#1c1b19] placeholder:text-[#8a726c] focus:border-[#92361e] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {PLATFORM_FILTERS.map((pf) => {
                  const active = platformFilter === pf;
                  return (
                    <button
                      key={pf}
                      type="button"
                      onClick={() => setPlatformFilter(pf)}
                      className={`rounded-sm border px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#1c1b19] bg-[#1c1b19] font-bold text-[#fdf8f5]'
                          : 'border-[#e6e2de] bg-[#ffffff] text-[#56423d] hover:bg-[#f8f3ef]'
                      }`}
                    >
                      {pf}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Responsive Card List for Mobile / Tablet / Narrow Browser Windows (< lg) */}
            <div className="space-y-3 lg:hidden">
              {filteredProjects.length === 0 ? (
                <div className="rounded-sm border border-[#e6e2de] bg-[#ffffff] px-4 py-10 text-center text-xs text-[#56423d]">
                  검색 조건에 맞는 앱이 없습니다.
                </div>
              ) : (
                filteredProjects.map((p) => {
                  const isJunior =
                    p.filterGroup === '주니어 빌더' ||
                    p.creator !== 'me' ||
                    p.builder.includes('주니어');
                  const accountRows = getPlatformAccountRows(p);

                  return (
                    <div
                      key={p.id}
                      className="rounded-sm border border-[#e6e2de] bg-[#ffffff] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="font-mono text-xs font-bold text-[#92361e] shrink-0 pt-0.5">
                            {p.number}
                          </span>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setInspectProject(p)}
                              className="text-left text-sm font-bold text-[#1c1b19] hover:text-[#92361e] transition-colors"
                            >
                              {p.name}
                            </button>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-[#8a726c]">
                              <span className="break-all">{p.id}</span>
                              <span>·</span>
                              <span className="whitespace-nowrap">스크린샷 {p.screenshots.length}장</span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {p.isPublished !== false ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#41594c] whitespace-nowrap">
                              <Eye className="h-3.5 w-3.5" />
                              공개
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8a726c] whitespace-nowrap">
                              <EyeOff className="h-3.5 w-3.5" />
                              비공개
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className={`inline-block rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap ${
                            isJunior
                              ? 'border-[#41594c]/30 bg-[#eef5f0] text-[#41594c]'
                              : 'border-[#92361e]/30 bg-[#fdf3ef] text-[#92361e]'
                          }`}
                        >
                          {isJunior ? '주니어 빌더' : '수석 빌더'}
                        </span>
                        <span className="inline-block rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1c1b19] whitespace-nowrap">
                          {p.publishPlatform || '미지정'}
                        </span>
                        <span className="font-mono text-[10px] text-[#56423d] whitespace-nowrap">
                          {p.filterGroup} · {p.startedAt || '날짜 미기재'}
                        </span>
                      </div>

                      <div className="rounded-xs border border-[#efebe6] bg-[#fdfcf9] px-3 py-2 space-y-1.5">
                        {getSafeDeployUrl(p.link || p.pendingUrl) && (
                          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#efebe6] pb-1.5">
                            <span className="font-mono text-[10px] font-bold text-[#56423d] shrink-0">
                              배포주소:
                            </span>
                            <a
                              href={getSafeDeployUrl(p.link || p.pendingUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#92361e] hover:underline break-all"
                            >
                              <span>{getSafeDeployUrl(p.link || p.pendingUrl)}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          </div>
                        )}
                        {accountRows.length > 0 ? (
                          <div className="space-y-1 font-mono text-[11px] text-[#38342e] break-all">
                            {accountRows.map((row) => (
                              <div key={`${row.platform}-${row.value}`} className="flex items-start gap-1.5">
                                <span className="shrink-0 font-bold text-[#92361e]">
                                  {row.platform}:
                                </span>
                                <span className="min-w-0 break-all">{row.value}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] text-[#8a726c]">
                            등록된 플랫폼 계정 없음
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-[#f2ede9]">
                        <button
                          type="button"
                          onClick={() => setInspectProject(p)}
                          className="rounded-xs border border-[#e6e2de] bg-[#ffffff] px-2.5 py-1.5 text-[11px] font-semibold text-[#1c1b19] hover:border-[#92361e] whitespace-nowrap"
                        >
                          상세
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyText(buildAiContextText(p), p.id)}
                          className="inline-flex items-center gap-1 rounded-xs border border-[#e6e2de] bg-[#ffffff] px-2.5 py-1.5 text-[11px] font-semibold text-[#1c1b19] hover:border-[#41594c] whitespace-nowrap"
                          title="AI 컨텍스트 복사"
                        >
                          {copiedId === p.id ? (
                            <>
                              <Check className="h-3 w-3 text-[#41594c]" />
                              <span className="text-[#41594c]">복사됨</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>AI 복사</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(p)}
                          className="inline-flex items-center gap-1 rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2.5 py-1.5 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3] whitespace-nowrap"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>수정</span>
                        </button>

                        {confirmDeleteId === p.id ? (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleDelete(p.id)}
                            className="rounded-xs bg-[#93000a] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#b31b24] whitespace-nowrap"
                          >
                            삭제 확인
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="rounded-xs border border-[#e6e2de] bg-[#ffffff] p-1.5 text-[#8a726c] hover:border-[#93000a] hover:text-[#93000a]"
                            aria-label={`${p.name} 삭제`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Management Console Table (Desktop lg+) */}
            <div className="hidden lg:block overflow-x-auto rounded-sm border border-[#e6e2de] bg-[#ffffff]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e6e2de] bg-[#f8f3ef] font-mono text-[11px] text-[#56423d]">
                    <th className="px-4 py-3 font-bold whitespace-nowrap">번호 · 앱 이름</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap">빌더 · 분류</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap">퍼블리쉬 위치</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap">연결 계정 · ID</th>
                    <th className="px-4 py-3 font-bold whitespace-nowrap">공개 전시</th>
                    <th className="px-4 py-3 text-right font-bold whitespace-nowrap">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6e2de]">
                  {filteredProjects.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#56423d]">
                        검색 조건에 맞는 앱이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredProjects.map((p) => {
                      const isJunior =
                        p.filterGroup === '주니어 빌더' ||
                        p.creator !== 'me' ||
                        p.builder.includes('주니어');
                      const accountRows = getPlatformAccountRows(p);

                      return (
                        <tr key={p.id} className="hover:bg-[#fdf8f5] transition-colors align-top">
                          <td className="px-4 py-3.5 min-w-[200px]">
                            <div className="flex items-start gap-2">
                              <span className="font-mono text-xs font-bold text-[#92361e] shrink-0">
                                {p.number}
                              </span>
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => setInspectProject(p)}
                                  className="text-left font-bold text-[#1c1b19] hover:text-[#92361e] transition-colors"
                                >
                                  {p.name}
                                </button>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-[#8a726c]">
                                  <span className="break-all">{p.id}</span>
                                  <span>·</span>
                                  <span className="whitespace-nowrap">스크린샷 {p.screenshots.length}장</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-block rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold ${
                                isJunior
                                  ? 'border-[#41594c]/30 bg-[#eef5f0] text-[#41594c]'
                                  : 'border-[#92361e]/30 bg-[#fdf3ef] text-[#92361e]'
                              }`}
                            >
                              {isJunior ? '주니어 빌더' : '수석 빌더'}
                            </span>
                            <div className="mt-1 font-mono text-[10px] text-[#56423d]">
                              {p.filterGroup} · {p.startedAt || '날짜 미기재'}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 min-w-[170px] max-w-[240px]">
                            <span className="inline-block rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1c1b19] whitespace-nowrap">
                              {p.publishPlatform || '미지정'}
                            </span>
                            {getSafeDeployUrl(p.link || p.pendingUrl) && (
                              <a
                                href={getSafeDeployUrl(p.link || p.pendingUrl)!}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="새 창으로 배포 사이트 열기"
                                className="mt-1.5 flex items-start gap-1 font-mono text-[11px] font-semibold text-[#92361e] hover:underline break-all"
                              >
                                <span>
                                  {getSafeDeployUrl(p.link || p.pendingUrl)!.replace(/^https?:\/\//, '')}
                                </span>
                                <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                              </a>
                            )}
                          </td>

                          <td className="px-4 py-3.5 min-w-[230px] max-w-[310px]">
                            {accountRows.length > 0 ? (
                              <div className="space-y-1 font-mono text-[11px] text-[#38342e]">
                                {accountRows.map((row) => (
                                  <div key={`${row.platform}-${row.value}`} className="flex items-start gap-1.5">
                                    <span className="shrink-0 font-bold text-[#92361e]">
                                      {row.platform}:
                                    </span>
                                    <span className="min-w-0 break-all">{row.value}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="font-mono text-[11px] text-[#8a726c] whitespace-nowrap">
                                등록된 플랫폼 계정 없음
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 whitespace-nowrap">
                            {p.isPublished !== false ? (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#41594c]">
                                <Eye className="h-3.5 w-3.5" />
                                공개
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8a726c]">
                                <EyeOff className="h-3.5 w-3.5" />
                                비공개
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setInspectProject(p)}
                                className="rounded-xs border border-[#e6e2de] bg-[#ffffff] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:border-[#92361e]"
                              >
                                상세
                              </button>
                              <button
                                type="button"
                                onClick={() => void copyText(buildAiContextText(p), p.id)}
                                className="inline-flex items-center gap-1 rounded-xs border border-[#e6e2de] bg-[#ffffff] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:border-[#41594c]"
                                title="AI 컨텍스트 복사"
                              >
                                {copiedId === p.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-[#41594c]" />
                                    <span className="text-[#41594c]">복사됨</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>AI 복사</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(p)}
                                className="inline-flex items-center gap-1 rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3]"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>수정</span>
                              </button>

                              {confirmDeleteId === p.id ? (
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => void handleDelete(p.id)}
                                  className="rounded-xs bg-[#93000a] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#b31b24]"
                                >
                                  삭제 확인
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  className="rounded-xs border border-[#e6e2de] bg-[#ffffff] p-1 text-[#8a726c] hover:border-[#93000a] hover:text-[#93000a]"
                                  aria-label={`${p.name} 삭제`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Private App Detail Modal */}
      {inspectProject && (
        <div
          className="fixed inset-0 z-[55] flex items-center justify-center bg-[#171614]/65 p-2 sm:p-5"
          onClick={() => setInspectProject(null)}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-2xl min-w-0 flex-col overflow-hidden rounded-lg border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-2xl [word-break:keep-all]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#dfd9cb] bg-[#f8f3ef] px-4 py-3.5 sm:px-5 shrink-0">
              <div className="flex items-start justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] font-bold text-[#92361e] break-all">
                    PRIVATE RECORD · #{inspectProject.number} ({inspectProject.id})
                  </span>
                  <h3 className="mt-0.5 text-base sm:text-lg font-bold text-[#1c1b19]">
                    {inspectProject.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectProject(null)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d] sm:hidden"
                  aria-label="상세 모달 닫기"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void copyText(buildAiContextText(inspectProject), inspectProject.id)
                  }
                  className="inline-flex items-center gap-1 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:border-[#41594c] whitespace-nowrap"
                >
                  {copiedId === inspectProject.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#41594c]" />
                      <span className="text-[#41594c]">복사됨</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>AI 컨텍스트 복사</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(inspectProject)}
                  className="inline-flex items-center gap-1 rounded-sm bg-[#92361e] px-3 py-1.5 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>수정</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectProject(null)}
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d]"
                  aria-label="상세 모달 닫기"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-xs min-w-0">
              <div className="rounded-sm border border-[#dfd9cb] bg-[#f8f3ef] p-4 space-y-2.5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-[#92361e]">
                  비공개 운영 · 배포 메타데이터 (/apps 전용)
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
                  <div className="min-w-0">
                    <dt className="text-[#8a726c]">주 퍼블리쉬 위치</dt>
                    <dd className="mt-0.5 font-bold text-[#1c1b19]">
                      {inspectProject.publishPlatform || '미지정'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[#8a726c]">AI Studio 계정</dt>
                    <dd className="mt-0.5 font-bold text-[#1c1b19] break-all">
                      {inspectProject.aiStudioAccount || '미지정'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[#8a726c]">GitHub 계정 · 저장소</dt>
                    <dd className="mt-0.5 font-bold text-[#1c1b19] break-all">
                      {[inspectProject.githubAccount, inspectProject.githubRepo]
                        .filter(Boolean)
                        .join(' · ') || '미지정'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[#8a726c]">Vercel 계정 · 프로젝트</dt>
                    <dd className="mt-0.5 font-bold text-[#1c1b19] break-all">
                      {[inspectProject.vercelAccount, inspectProject.vercelProject]
                        .filter(Boolean)
                        .join(' · ') || '미지정'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[#8a726c]">Firebase 계정 · 프로젝트 ID</dt>
                    <dd className="mt-0.5 text-[#1c1b19] break-all">
                      {[inspectProject.firebaseAccount, inspectProject.firebaseProjectId]
                        .filter(Boolean)
                        .join(' · ') || '미지정'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[#8a726c]">전화번호 · 기타 계정</dt>
                    <dd className="mt-0.5 text-[#1c1b19] break-all">
                      {[inspectProject.phoneNumber, inspectProject.googleAccount]
                        .filter(Boolean)
                        .join(' · ') || '미지정'}
                    </dd>
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <dt className="text-[#8a726c]">배포 주소 (클릭 시 새 창 이동)</dt>
                    <dd className="mt-0.5">
                      {getSafeDeployUrl(inspectProject.link || inspectProject.pendingUrl) ? (
                        <a
                          href={getSafeDeployUrl(inspectProject.link || inspectProject.pendingUrl)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono font-bold text-[#92361e] hover:underline break-all"
                        >
                          <span>{getSafeDeployUrl(inspectProject.link || inspectProject.pendingUrl)}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[#8a726c]">미등록 / 로컬 전용</span>
                      )}
                    </dd>
                  </div>
                </dl>
                {inspectProject.architectureNote && (
                  <div className="border-t border-[#e6e2de] pt-2.5">
                    <span className="font-mono text-[10px] text-[#8a726c]">아키텍처·운영 메모</span>
                    <p className="mt-1 leading-relaxed text-[#1c1b19]">
                      {renderTextWithClickableUrls(inspectProject.architectureNote)}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2 min-w-0">
                <p className="font-mono text-[10px] font-bold text-[#56423d]">공개 전시 정보</p>
                <p className="font-semibold text-sm text-[#1c1b19]">{inspectProject.summary}</p>
                <p className="leading-relaxed text-[#56423d]">{inspectProject.purpose}</p>
                <div className="flex flex-wrap gap-x-2 gap-y-1 pt-1 font-mono text-[11px] text-[#56423d]">
                  <span>빌더: {inspectProject.builder}</span>
                  <span>·</span>
                  <span>도구: {inspectProject.tools.join(', ')}</span>
                  <span>·</span>
                  <span>
                    시작/수정: {inspectProject.startedAt || '미기재'} /{' '}
                    {inspectProject.updatedAt || '미기재'}
                  </span>
                </div>
                {inspectProject.link && (
                  <a
                    href={inspectProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#92361e] hover:underline break-all"
                  >
                    <span>{inspectProject.link}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {editingProject && (
        <ProjectEditFormModal
          initial={editingProject}
          isNew={isCreatingNew}
          busy={busyAction}
          error={consoleError}
          onCancel={() => {
            setEditingProject(null);
            setIsCreatingNew(false);
          }}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}

export default AdminConsoleModal;
