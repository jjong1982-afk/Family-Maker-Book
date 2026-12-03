import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
} from 'lucide-react';
import { ManagedProject } from '../data/projects';
import { buildAiContextText } from '../services/projectRepository';
import { getPlatformAccountRows, getSafeDeployUrl } from '../utils/adminHelpers';

interface AdminProjectListProps {
  filteredProjects: ManagedProject[];
  copiedId: string | null;
  confirmDeleteId: string | null;
  busyAction: boolean;
  onInspect: (project: ManagedProject) => void;
  onEdit: (project: ManagedProject) => void;
  onCopyAiContext: (text: string, markId: string) => void;
  onConfirmDelete: (appId: string) => void;
  onDelete: (appId: string) => void;
}

export function AdminProjectList({
  filteredProjects,
  copiedId,
  confirmDeleteId,
  busyAction,
  onInspect,
  onEdit,
  onCopyAiContext,
  onConfirmDelete,
  onDelete,
}: AdminProjectListProps) {
  return (
    <>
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
            const deployUrl = getSafeDeployUrl(p.link || p.pendingUrl);

            return (
              <div
                key={p.id}
                className="rounded-sm border border-[#e6e2de] bg-[#ffffff] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold whitespace-nowrap shrink-0 pt-0.5 ${
                        p.number.startsWith('J-') ? 'text-[#41594c]' : 'text-[#92361e]'
                      }`}
                    >
                      {p.number}
                    </span>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onInspect(p)}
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
                  {deployUrl && (
                    <div className="flex flex-wrap items-center gap-1.5 border-b border-[#efebe6] pb-1.5">
                      <span className="font-mono text-[10px] font-bold text-[#56423d] shrink-0">
                        배포주소:
                      </span>
                      <a
                        href={deployUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#92361e] hover:underline break-all"
                      >
                        <span>{deployUrl}</span>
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
                    onClick={() => onInspect(p)}
                    className="rounded-xs border border-[#e6e2de] bg-[#ffffff] px-2.5 py-1.5 text-[11px] font-semibold text-[#1c1b19] hover:border-[#92361e] whitespace-nowrap"
                  >
                    상세
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyAiContext(buildAiContextText(p), p.id)}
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
                    onClick={() => onEdit(p)}
                    className="inline-flex items-center gap-1 rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2.5 py-1.5 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3] whitespace-nowrap"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>수정</span>
                  </button>

                  {confirmDeleteId === p.id ? (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => onDelete(p.id)}
                      className="rounded-xs bg-[#93000a] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#b31b24] whitespace-nowrap"
                    >
                      삭제 확인
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onConfirmDelete(p.id)}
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
                const deployUrl = getSafeDeployUrl(p.link || p.pendingUrl);

                return (
                  <tr key={p.id} className="hover:bg-[#fdf8f5] transition-colors align-top">
                    <td className="px-4 py-3.5 min-w-[200px]">
                      <div className="flex items-start gap-2">
                        <span
                          className={`font-mono text-xs font-bold whitespace-nowrap shrink-0 ${
                            p.number.startsWith('J-') ? 'text-[#41594c]' : 'text-[#92361e]'
                          }`}
                        >
                          {p.number}
                        </span>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onInspect(p)}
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
                      {deployUrl && (
                        <a
                          href={deployUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="새 창으로 배포 사이트 열기"
                          className="mt-1.5 flex items-start gap-1 font-mono text-[11px] font-semibold text-[#92361e] hover:underline break-all"
                        >
                          <span>{deployUrl.replace(/^https?:\/\//, '')}</span>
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
                          onClick={() => onInspect(p)}
                          className="rounded-xs border border-[#e6e2de] bg-[#ffffff] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:border-[#92361e]"
                        >
                          상세
                        </button>
                        <button
                          type="button"
                          onClick={() => onCopyAiContext(buildAiContextText(p), p.id)}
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
                          onClick={() => onEdit(p)}
                          className="inline-flex items-center gap-1 rounded-xs border border-[#dfd9cb] bg-[#f8f3ef] px-2 py-1 text-[11px] font-semibold text-[#1c1b19] hover:bg-[#ece7e3]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>수정</span>
                        </button>

                        {confirmDeleteId === p.id ? (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => onDelete(p.id)}
                            className="rounded-xs bg-[#93000a] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#b31b24]"
                          >
                            삭제 확인
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onConfirmDelete(p.id)}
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
    </>
  );
}
