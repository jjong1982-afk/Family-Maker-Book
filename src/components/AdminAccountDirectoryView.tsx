import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Phone,
  Plus,
  Search,
} from 'lucide-react';
import { ManagedProject } from '../data/projects';
import {
  AccountRecord,
  AggregatedAccount,
  buildAccountDirectory,
  buildPlatformGroups,
  buildPublishChannelGroups,
  createBlankAccountRecord,
  toAccountRecordFromAggregated,
} from '../utils/accountDirectory';
import { getSafeDeployUrl } from '../utils/adminHelpers';

export type AccountViewMode = 'email' | 'platform' | 'publish';

interface AdminAccountDirectoryViewProps {
  projects: ManagedProject[];
  accountRecords: AccountRecord[];
  copiedId: string | null;
  onCopyText: (text: string, markId: string) => void;
  onInspectProject: (project: ManagedProject) => void;
  onEditProject: (project: ManagedProject) => void;
  onOpenNewAccount: () => void;
  onEditAccount: (record: AccountRecord, hasSavedRecord: boolean) => void;
}

export function AdminAccountDirectoryView({
  projects,
  accountRecords,
  copiedId,
  onCopyText,
  onInspectProject,
  onEditProject,
  onOpenNewAccount,
  onEditAccount,
}: AdminAccountDirectoryViewProps) {
  const [viewMode, setViewMode] = useState<AccountViewMode>('email');
  const [searchQuery, setSearchQuery] = useState('');

  const aggregatedAccounts = useMemo(
    () => buildAccountDirectory(projects, accountRecords),
    [projects, accountRecords]
  );

  const platformGroups = useMemo(
    () => buildPlatformGroups(projects, accountRecords),
    [projects, accountRecords]
  );

  const publishGroups = useMemo(
    () => buildPublishChannelGroups(projects),
    [projects]
  );

  const stats = useMemo(() => {
    const withPublish = aggregatedAccounts.filter((a) => a.publishedApps.length > 0).length;
    const withContactOrNote = aggregatedAccounts.filter(
      (a) => Boolean(a.phoneNumber || a.recoveryEmail || a.note)
    ).length;
    const unassignedPublish = projects.filter((p) => {
      const group = publishGroups.find(
        (g) => g.platformLabel === (p.publishPlatform.trim() || '미지정')
      );
      const entry = group?.apps.find((a) => a.project.id === p.id);
      return !entry?.publisherAccount;
    }).length;

    return {
      totalAccounts: aggregatedAccounts.length,
      withPublish,
      withContactOrNote,
      unassignedPublish,
    };
  }, [aggregatedAccounts, projects, publishGroups]);

  const q = searchQuery.trim().toLowerCase();

  const filteredEmailAccounts = useMemo(() => {
    if (!q) return aggregatedAccounts;
    return aggregatedAccounts.filter((acc) => {
      const hay = [
        acc.email,
        acc.label,
        acc.phoneNumber,
        acc.recoveryEmail,
        acc.note,
        acc.allPlatforms.join(' '),
        acc.resourceIds.join(' '),
        acc.apps.map((a) => `${a.project.number} ${a.project.name} ${a.project.id}`).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [aggregatedAccounts, q]);

  const filteredPlatformGroups = useMemo(() => {
    if (!q) return platformGroups;
    return platformGroups
      .map((group) => {
        const platformMatches = group.platform.toLowerCase().includes(q);
        const matchingAccounts = group.accounts.filter((acc) => {
          if (platformMatches) return true;
          const hay = [
            acc.email,
            acc.label,
            acc.phoneNumber,
            acc.note,
            acc.apps
              .map(
                (a) =>
                  `${a.project.number} ${a.project.name} ${a.project.id} ${a.resourceId || ''}`
              )
              .join(' '),
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        });
        return { ...group, accounts: matchingAccounts };
      })
      .filter((group) => group.accounts.length > 0);
  }, [platformGroups, q]);

  const filteredPublishGroups = useMemo(() => {
    if (!q) return publishGroups;
    return publishGroups
      .map((group) => {
        const channelMatches = group.platformLabel.toLowerCase().includes(q);
        const matchingApps = group.apps.filter((entry) => {
          if (channelMatches) return true;
          const hay = [
            entry.project.number,
            entry.project.name,
            entry.project.id,
            entry.publisherAccount,
            entry.deployUrl,
            entry.builderAccounts.map((b) => `${b.platform} ${b.email}`).join(' '),
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        });
        return { ...group, apps: matchingApps };
      })
      .filter((group) => group.apps.length > 0);
  }, [publishGroups, q]);

  const handleOpenEditByEmail = (email: string) => {
    const match = aggregatedAccounts.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (match) {
      onEditAccount(toAccountRecordFromAggregated(match), match.hasSavedRecord);
      return;
    }
    onEditAccount(createBlankAccountRecord(email), false);
  };

  return (
    <div className="space-y-5">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
          <span className="block truncate font-mono text-[10px] text-[#56423d]">
            총 관리 아이디
          </span>
          <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#1c1b19] whitespace-nowrap">
            {stats.totalAccounts}개 계정
          </p>
        </div>
        <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
          <span className="block truncate font-mono text-[10px] text-[#41594c]">
            퍼블리쉬 보유 계정
          </span>
          <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#41594c] whitespace-nowrap">
            {stats.withPublish}개 계정
          </p>
        </div>
        <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
          <span className="block truncate font-mono text-[10px] text-[#56423d]">
            인증폰 · 복구 · 메모
          </span>
          <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#1c1b19] whitespace-nowrap">
            {stats.withContactOrNote}개 등록
          </p>
        </div>
        <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 sm:p-3.5">
          <span className="block truncate font-mono text-[10px] text-[#92361e]">
            퍼블리쉬 아이디 미지정
          </span>
          <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums text-[#735b20] whitespace-nowrap">
            {stats.unassignedPublish}개 앱
          </p>
        </div>
      </div>

      {/* Controls Bar: Search + 3-Axis View Switcher + Add New ID */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:w-80 2xl:w-96 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a726c]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이메일, 전화번호, 메모, 앱 이름 검색..."
            className="w-full min-w-0 rounded-sm border border-[#dfd9cb] bg-[#ffffff] py-2 pl-9 pr-3 text-xs leading-normal text-[#1c1b19] placeholder:text-[#8a726c] focus:border-[#92361e] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="아이디 정리 기준"
            className="inline-flex items-center gap-1 rounded-sm border border-[#dfd9cb] bg-[#f2ede9] p-1"
          >
            {(
              [
                { id: 'email', label: '이메일별' },
                { id: 'platform', label: '플랫폼별' },
                { id: 'publish', label: '퍼블리쉬별' },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-xs px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#1c1b19] text-[#fdf8f5]'
                      : 'text-[#56423d] hover:text-[#1c1b19]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenNewAccount}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#92361e] px-3 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>새 아이디 등록</span>
          </button>
        </div>
      </div>

      {/* View 1: Email-Centric View */}
      {viewMode === 'email' && (
        filteredEmailAccounts.length === 0 ? (
          <div className="rounded-sm border border-[#e6e2de] bg-[#ffffff] px-4 py-10 text-center space-y-3">
            <p className="text-xs text-[#56423d]">
              {q ? '검색 조건에 맞는 계정이 없습니다.' : '아직 등록된 아이디가 없습니다.'}
            </p>
            {q ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-sm border border-[#dfd9cb] bg-[#f8f3ef] px-3 py-1.5 text-xs font-semibold text-[#1c1b19]"
              >
                검색 초기화
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenNewAccount}
                className="rounded-sm bg-[#92361e] px-3.5 py-2 text-xs font-semibold text-[#fdf8f5]"
              >
                첫 아이디 등록하기
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredEmailAccounts.map((acc: AggregatedAccount) => {
              const emailCopyKey = `acc-email-${acc.id}`;
              const phoneCopyKey = `acc-phone-${acc.id}`;

              return (
                <article
                  key={acc.id}
                  className="rounded-sm border border-[#e6e2de] bg-[#ffffff] flex flex-col justify-between"
                >
                  <div>
                    {/* Account Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-[#efebe6] bg-[#f8f3ef] px-4 py-3.5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onCopyText(acc.email, emailCopyKey)}
                            className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#1c1b19] hover:text-[#92361e] break-all text-left"
                            title="이메일 복사"
                          >
                            <span>{acc.email}</span>
                            {copiedId === emailCopyKey ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#41594c]" />
                            ) : (
                              <Copy className="h-3 w-3 shrink-0 text-[#8a726c]" />
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#56423d]">
                          <span>{acc.label || '담당·용도 미지정'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">
                            {acc.allPlatforms.length > 0
                              ? acc.allPlatforms.join(' · ')
                              : '플랫폼 미지정'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onEditAccount(toAccountRecordFromAggregated(acc), acc.hasSavedRecord)
                        }
                        className="inline-flex items-center gap-1 rounded-xs border border-[#dfd9cb] bg-[#ffffff] px-2.5 py-1.5 text-[11px] font-semibold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] whitespace-nowrap shrink-0"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>정보 수정</span>
                      </button>
                    </div>

                    {/* Contact / Recovery / Memo Metadata */}
                    <div className="px-4 py-3 border-b border-[#efebe6] space-y-1.5 text-[11px] text-[#38342e]">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
                        <span className="inline-flex items-center gap-1 text-[#56423d]">
                          <Phone className="h-3 w-3 text-[#8a726c]" />
                          {acc.phoneNumber ? (
                            <button
                              type="button"
                              onClick={() => onCopyText(acc.phoneNumber, phoneCopyKey)}
                              className="inline-flex items-center gap-1 font-bold text-[#1c1b19] hover:text-[#92361e]"
                              title="인증 번호 복사"
                            >
                              <span>{acc.phoneNumber}</span>
                              {copiedId === phoneCopyKey ? (
                                <Check className="h-3 w-3 text-[#41594c]" />
                              ) : (
                                <Copy className="h-2.5 w-2.5 text-[#8a726c]" />
                              )}
                            </button>
                          ) : (
                            <span className="text-[#8a726c]">인증폰 미등록</span>
                          )}
                        </span>

                        <span className="text-[#56423d] break-all">
                          복구메일:{' '}
                          <span className={acc.recoveryEmail ? 'font-bold text-[#1c1b19]' : 'text-[#8a726c]'}>
                            {acc.recoveryEmail || '미등록'}
                          </span>
                        </span>
                      </div>

                      {acc.note && (
                        <p className="text-xs leading-relaxed text-[#56423d]">{acc.note}</p>
                      )}
                    </div>

                    {/* Connected Apps: Published vs Created/Linked */}
                    <div className="p-4 space-y-4">
                      {/* Published Apps */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-[#41594c]">
                            퍼블리쉬한 앱 ({acc.publishedApps.length})
                          </span>
                          <span className="font-mono text-[10px] text-[#8a726c]">
                            주 배포 플랫폼 기준
                          </span>
                        </div>

                        {acc.publishedApps.length === 0 ? (
                          <p className="text-[11px] text-[#8a726c]">
                            이 계정으로 직접 퍼블리쉬한 앱이 없습니다.
                          </p>
                        ) : (
                          <ul className="divide-y divide-[#efebe6] border border-[#efebe6] rounded-xs">
                            {acc.publishedApps.map(({ project, roles }) => {
                              const deployUrl = getSafeDeployUrl(project.link || project.pendingUrl);
                              return (
                                <li
                                  key={`pub-${acc.id}-${project.id}`}
                                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-[#fdf8f5] transition-colors"
                                >
                                  <button
                                    type="button"
                                    onClick={() => onInspectProject(project)}
                                    className="min-w-0 flex-1 text-left"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="font-mono text-[11px] font-bold text-[#41594c] shrink-0 tabular-nums">
                                        {project.number}
                                      </span>
                                      <span className="truncate font-semibold text-[#1c1b19] hover:text-[#92361e]">
                                        {project.name}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 font-mono text-[10px] text-[#56423d]">
                                      <span className="font-bold text-[#41594c]">
                                        {project.publishPlatform || '미지정'} 배포
                                      </span>
                                      <span>·</span>
                                      <span>역할: {roles.join(', ')}</span>
                                      <span>·</span>
                                      <span>
                                        {project.isPublished !== false ? '전시관 공개' : '전시관 비공개'}
                                      </span>
                                    </div>
                                  </button>

                                  <div className="flex items-center gap-1 shrink-0">
                                    {deployUrl && (
                                      <a
                                        href={deployUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-xs border border-[#e6e2de] bg-[#ffffff] p-1.5 text-[#56423d] hover:text-[#92361e]"
                                        title="배포 사이트 열기"
                                      >
                                        <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => onEditProject(project)}
                                      className="rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3] whitespace-nowrap"
                                    >
                                      수정
                                    </button>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      {/* Created / Supporting Apps */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-[#92361e]">
                            제작 · 연동 앱 ({acc.createdOnlyApps.length})
                          </span>
                          <span className="font-mono text-[10px] text-[#8a726c]">
                            작업·저장소·DB 연결
                          </span>
                        </div>

                        {acc.createdOnlyApps.length === 0 ? (
                          <p className="text-[11px] text-[#8a726c]">
                            별도 보조·제작 연결로만 묶인 앱이 없습니다.
                          </p>
                        ) : (
                          <ul className="divide-y divide-[#efebe6] border border-[#efebe6] rounded-xs">
                            {acc.createdOnlyApps.map(({ project, roles }) => (
                              <li
                                key={`work-${acc.id}-${project.id}`}
                                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-[#fdf8f5] transition-colors"
                              >
                                <button
                                  type="button"
                                  onClick={() => onInspectProject(project)}
                                  className="min-w-0 flex-1 text-left"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono text-[11px] font-bold text-[#92361e] shrink-0 tabular-nums">
                                      {project.number}
                                    </span>
                                    <span className="truncate font-semibold text-[#1c1b19] hover:text-[#92361e]">
                                      {project.name}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 font-mono text-[10px] text-[#56423d]">
                                    <span>역할: {roles.join(', ')}</span>
                                    <span>·</span>
                                    <span>실배포: {project.publishPlatform || '미지정'}</span>
                                  </div>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onEditProject(project)}
                                  className="rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3] whitespace-nowrap shrink-0"
                                >
                                  수정
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Summary */}
                  <div className="flex items-center justify-between border-t border-[#efebe6] bg-[#fdfcf9] px-4 py-2 font-mono text-[10px] text-[#8a726c]">
                    <span className="tabular-nums">총 연결 앱 {acc.apps.length}개</span>
                    <span>
                      {acc.hasSavedRecord ? 'Firestore /accounts 저장됨' : '앱 메타데이터 자동 집계'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}

      {/* View 2: Platform-Centric View */}
      {viewMode === 'platform' && (
        filteredPlatformGroups.length === 0 ? (
          <div className="rounded-sm border border-[#e6e2de] bg-[#ffffff] px-4 py-10 text-center text-xs text-[#56423d]">
            검색 조건에 맞는 플랫폼 또는 계정이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPlatformGroups.map((group) => (
              <section
                key={group.platform}
                className="rounded-sm border border-[#e6e2de] bg-[#ffffff] overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e2de] bg-[#f8f3ef] px-4 py-3">
                  <h3 className="text-sm font-bold text-[#1c1b19]">{group.platform}</h3>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#56423d] tabular-nums">
                    <span>계정 {group.accounts.length}개</span>
                    <span aria-hidden="true">·</span>
                    <span>연결 앱 {group.totalAppsCount}개</span>
                  </div>
                </div>

                {group.accounts.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-[#8a726c]">
                    이 플랫폼에 연결된 계정이 아직 없습니다.
                  </p>
                ) : (
                  <div className="divide-y divide-[#efebe6]">
                    {group.accounts.map((acc) => (
                      <div
                        key={`${group.platform}-${acc.email}`}
                        className="p-4 flex flex-col lg:flex-row lg:items-start justify-between gap-3"
                      >
                        <div className="min-w-0 lg:w-72 shrink-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEditByEmail(acc.email)}
                              className="font-mono text-xs font-bold text-[#1c1b19] hover:text-[#92361e] break-all text-left"
                            >
                              {acc.email}
                            </button>
                          </div>
                          <div className="text-[11px] text-[#56423d] space-x-1.5">
                            <span>{acc.label || '용도 미지정'}</span>
                            {acc.phoneNumber && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{acc.phoneNumber}</span>
                              </>
                            )}
                          </div>
                          {acc.note && (
                            <p className="text-[11px] text-[#8a726c] line-clamp-2">{acc.note}</p>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          {acc.apps.length === 0 ? (
                            <span className="text-[11px] text-[#8a726c]">
                              연결된 앱 없음 (수동 플랫폼 등록)
                            </span>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {acc.apps.map(({ project, isPublisher, resourceId }) => (
                                <div
                                  key={`${group.platform}-${acc.email}-${project.id}`}
                                  className="flex items-center justify-between gap-2 rounded-xs border border-[#efebe6] bg-[#fdfcf9] px-3 py-2 text-xs"
                                >
                                  <button
                                    type="button"
                                    onClick={() => onInspectProject(project)}
                                    className="min-w-0 flex-1 text-left"
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className="font-mono text-[10px] font-bold text-[#92361e] shrink-0 tabular-nums">
                                        {project.number}
                                      </span>
                                      <span className="truncate font-semibold text-[#1c1b19] hover:text-[#92361e]">
                                        {project.name}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 font-mono text-[10px] text-[#56423d]">
                                      <span className={isPublisher ? 'font-bold text-[#41594c]' : ''}>
                                        {isPublisher ? '퍼블리쉬' : '제작/연동'}
                                      </span>
                                      {resourceId && (
                                        <>
                                          <span>·</span>
                                          <span className="truncate">{resourceId}</span>
                                        </>
                                      )}
                                    </div>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onEditProject(project)}
                                    className="rounded-xs border border-[#dfd9cb] bg-[#ffffff] px-2 py-1 text-[10px] font-semibold text-[#1c1b19] hover:border-[#92361e] whitespace-nowrap shrink-0"
                                  >
                                    수정
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )
      )}

      {/* View 3: Publish-Channel-Centric View */}
      {viewMode === 'publish' && (
        filteredPublishGroups.length === 0 ? (
          <div className="rounded-sm border border-[#e6e2de] bg-[#ffffff] px-4 py-10 text-center text-xs text-[#56423d]">
            검색 조건에 맞는 퍼블리쉬 채널 또는 앱이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPublishGroups.map((group) => (
              <section
                key={group.platformLabel}
                className="rounded-sm border border-[#e6e2de] bg-[#ffffff] overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e2de] bg-[#f8f3ef] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#1c1b19]">{group.platformLabel}</h3>
                    <span className="text-xs text-[#56423d]">퍼블리쉬 기준</span>
                  </div>
                  <div className="font-mono text-[11px] text-[#56423d] tabular-nums">
                    전체 {group.apps.length}개 · 전시 공개 {group.publishedCount}개
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#efebe6] bg-[#fdfcf9] font-mono text-[11px] text-[#56423d]">
                        <th className="px-4 py-2.5 font-bold whitespace-nowrap">앱</th>
                        <th className="px-4 py-2.5 font-bold whitespace-nowrap">퍼블리쉬 담당 아이디</th>
                        <th className="px-4 py-2.5 font-bold whitespace-nowrap">함께 쓰인 제작·DB 아이디</th>
                        <th className="px-4 py-2.5 font-bold whitespace-nowrap">배포 주소</th>
                        <th className="px-4 py-2.5 font-bold whitespace-nowrap">전시</th>
                        <th className="px-4 py-2.5 text-right font-bold whitespace-nowrap">작업</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#efebe6]">
                      {group.apps.map(({ project, publisherAccount, builderAccounts, deployUrl }) => {
                        const safeDeploy = getSafeDeployUrl(deployUrl);
                        return (
                          <tr key={`pubch-${project.id}`} className="hover:bg-[#fdf8f5] align-top">
                            <td className="px-4 py-3 min-w-[180px]">
                              <button
                                type="button"
                                onClick={() => onInspectProject(project)}
                                className="text-left"
                              >
                                <span className="font-mono text-[11px] font-bold text-[#92361e] mr-1.5 tabular-nums">
                                  {project.number}
                                </span>
                                <span className="font-bold text-[#1c1b19] hover:text-[#92361e]">
                                  {project.name}
                                </span>
                              </button>
                            </td>

                            <td className="px-4 py-3 min-w-[180px] font-mono text-[11px]">
                              {publisherAccount ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditByEmail(publisherAccount)}
                                  className="font-bold text-[#41594c] hover:underline break-all text-left"
                                >
                                  {publisherAccount}
                                </button>
                              ) : (
                                <span className="text-[#92361e]">담당 아이디 미지정</span>
                              )}
                            </td>

                            <td className="px-4 py-3 min-w-[200px] font-mono text-[11px] text-[#56423d]">
                              {builderAccounts.length > 0 ? (
                                <div className="space-y-0.5">
                                  {builderAccounts.map((b, idx) => (
                                    <div key={`${project.id}-${b.platform}-${idx}`} className="break-all">
                                      <span className="text-[#8a726c]">{b.platform}:</span>{' '}
                                      <span>{b.email}</span>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[#8a726c]">동일 계정 / 없음</span>
                              )}
                            </td>

                            <td className="px-4 py-3 min-w-[180px] font-mono text-[11px]">
                              {safeDeploy ? (
                                <a
                                  href={safeDeploy}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#92361e] hover:underline break-all"
                                >
                                  <span>{safeDeploy.replace(/^https?:\/\//, '')}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ) : (
                                <span className="text-[#8a726c]">미등록 / 로컬</span>
                              )}
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px]">
                              {project.isPublished !== false ? (
                                <span className="inline-flex items-center gap-1 font-bold text-[#41594c]">
                                  <Eye className="h-3.5 w-3.5" />
                                  공개
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[#8a726c]">
                                  <EyeOff className="h-3.5 w-3.5" />
                                  비공개
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onEditProject(project)}
                                className="rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2.5 py-1 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3]"
                              >
                                앱 수정
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        )
      )}
    </div>
  );
}
