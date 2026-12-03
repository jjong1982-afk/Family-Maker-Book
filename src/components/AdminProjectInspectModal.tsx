import { Check, Copy, ExternalLink, Pencil, X } from 'lucide-react';
import { ManagedProject } from '../data/projects';
import { buildAiContextText } from '../services/projectRepository';
import { getSafeDeployUrl, renderTextWithClickableUrls } from '../utils/adminHelpers';

interface AdminProjectInspectModalProps {
  project: ManagedProject;
  copiedId: string | null;
  onCopyAiContext: (text: string, markId: string) => void;
  onEdit: (project: ManagedProject) => void;
  onClose: () => void;
}

export function AdminProjectInspectModal({
  project,
  copiedId,
  onCopyAiContext,
  onEdit,
  onClose,
}: AdminProjectInspectModalProps) {
  const deployUrl = getSafeDeployUrl(project.link || project.pendingUrl);
  const safePublicLink = getSafeDeployUrl(project.link);

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-[#171614]/65 p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl min-w-0 flex-col overflow-hidden rounded-lg border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-2xl [word-break:keep-all]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#dfd9cb] bg-[#f8f3ef] px-4 py-3.5 sm:px-5 shrink-0">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <span className="block font-mono text-[11px] font-bold text-[#92361e] break-all">
                PRIVATE RECORD · {project.number} ({project.id})
              </span>
              <h3 className="mt-0.5 text-base sm:text-lg font-bold text-[#1c1b19]">
                {project.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d] sm:hidden"
              aria-label="상세 모달 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onCopyAiContext(buildAiContextText(project), project.id)}
              className="inline-flex items-center gap-1 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:border-[#41594c] whitespace-nowrap"
            >
              {copiedId === project.id ? (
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
              onClick={() => onEdit(project)}
              className="inline-flex items-center gap-1 rounded-sm bg-[#92361e] px-3 py-1.5 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>수정</span>
            </button>
            <button
              type="button"
              onClick={onClose}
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
                  {project.publishPlatform || '미지정'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[#8a726c]">AI Studio 계정</dt>
                <dd className="mt-0.5 font-bold text-[#1c1b19] break-all">
                  {project.aiStudioAccount || '미지정'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[#8a726c]">GitHub 계정 · 저장소</dt>
                <dd className="mt-0.5 font-bold text-[#1c1b19] break-all">
                  {[project.githubAccount, project.githubRepo].filter(Boolean).join(' · ') || '미지정'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[#8a726c]">Vercel 계정 · 프로젝트</dt>
                <dd className="mt-0.5 font-bold text-[#1c1b19] break-all">
                  {[project.vercelAccount, project.vercelProject].filter(Boolean).join(' · ') || '미지정'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[#8a726c]">Firebase 계정 · 프로젝트 ID</dt>
                <dd className="mt-0.5 text-[#1c1b19] break-all">
                  {[project.firebaseAccount, project.firebaseProjectId].filter(Boolean).join(' · ') || '미지정'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[#8a726c]">전화번호 · 기타 계정</dt>
                <dd className="mt-0.5 text-[#1c1b19] break-all">
                  {[project.phoneNumber, project.googleAccount].filter(Boolean).join(' · ') || '미지정'}
                </dd>
              </div>
              <div className="min-w-0 sm:col-span-2">
                <dt className="text-[#8a726c]">배포 주소 (클릭 시 새 창 이동)</dt>
                <dd className="mt-0.5">
                  {deployUrl ? (
                    <a
                      href={deployUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono font-bold text-[#92361e] hover:underline break-all"
                    >
                      <span>{deployUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-[#8a726c]">미등록 / 로컬 전용</span>
                  )}
                </dd>
              </div>
            </dl>
            {project.architectureNote && (
              <div className="border-t border-[#e6e2de] pt-2.5">
                <span className="font-mono text-[10px] text-[#8a726c]">아키텍처·운영 메모</span>
                <p className="mt-1 leading-relaxed text-[#1c1b19]">
                  {renderTextWithClickableUrls(project.architectureNote)}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <p className="font-mono text-[10px] font-bold text-[#56423d]">공개 전시 정보</p>
            <p className="font-semibold text-sm text-[#1c1b19]">{project.summary}</p>
            <p className="leading-relaxed text-[#56423d]">{project.purpose}</p>
            <div className="flex flex-wrap gap-x-2 gap-y-1 pt-1 font-mono text-[11px] text-[#56423d]">
              <span>빌더: {project.builder}</span>
              <span>·</span>
              <span>도구: {project.tools.join(', ')}</span>
              <span>·</span>
              <span>
                시작/수정: {project.startedAt || '미기재'} / {project.updatedAt || '미기재'}
              </span>
            </div>
            {safePublicLink && (
              <a
                href={safePublicLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#92361e] hover:underline break-all"
              >
                <span>{safePublicLink}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
