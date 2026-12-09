import { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  RefreshCw,
  X,
} from 'lucide-react';
import { parseFirestoreErrorInfo } from '../lib/firebase';
import {
  buildSyncDiagnosticReportText,
  buildSyncEnvironmentSnapshot,
  SyncReport,
} from '../services/projectRepository';

interface SyncDiagnosticBannerProps {
  user: User;
  syncReport: SyncReport | null;
  syncError: string | null;
  consoleError: string | null;
  isSyncing: boolean;
  copiedDiagnostic: boolean;
  onRetrySync: () => Promise<void>;
  onCopyDiagnostic: (text: string) => void;
  onDismiss: () => void;
}

export function SyncDiagnosticBanner({
  user,
  syncReport,
  syncError,
  consoleError,
  isSyncing,
  copiedDiagnostic,
  onRetrySync,
  onCopyDiagnostic,
  onDismiss,
}: SyncDiagnosticBannerProps) {
  const errorDetails = syncReport?.errorDetails ?? [];
  const [expanded, setExpanded] = useState(errorDetails.length > 0 && errorDetails.length <= 3);

  const env = useMemo(
    () => syncReport?.environment ?? buildSyncEnvironmentSnapshot(user),
    [syncReport, user]
  );

  const parsedConsoleErr = useMemo(
    () => (consoleError ? parseFirestoreErrorInfo(consoleError) : null),
    [consoleError]
  );

  const primaryCauseHint = useMemo(() => {
    if (errorDetails.length > 0) {
      return errorDetails[0].probableCause;
    }
    if (parsedConsoleErr) {
      if (!parsedConsoleErr.authInfo.emailVerified) {
        return '로그인 계정의 이메일 인증이 확인되지 않았습니다.';
      }
      if (env.isPotentiallyStaleHost) {
        return `현재 ${env.hostname} 환경에서 구버전 빌드가 실행 중일 수 있습니다. 최신 빌드 반영 여부를 확인해 주세요.`;
      }
      return `대상 경로(${parsedConsoleErr.path || 'Firestore'}) 쓰기 작업(${parsedConsoleErr.operationType})이 보안 규칙에서 거부되었습니다.`;
    }
    if (env.isPotentiallyStaleHost) {
      return `현재 ${env.hostname} 환경이 최신 개발 코드와 다를 수 있습니다. AI Studio 개발 미리보기 또는 최신 배포본에서 다시 시도해 주세요.`;
    }
    return '보안 규칙, 로그인 계정, 또는 문서 메타데이터(ownerUid · createdAt) 불일치 여부를 아래 진단 항목에서 확인하세요.';
  }, [errorDetails, parsedConsoleErr, env]);

  const summaryHeadline =
    consoleError && !parsedConsoleErr
      ? consoleError
      : parsedConsoleErr
        ? `[${parsedConsoleErr.path || 'firestore'}] ${parsedConsoleErr.error}`
        : syncError || '동기화 중 권한 또는 연결 오류가 발생했습니다.';

  const diagnosticText = useMemo(
    () =>
      buildSyncDiagnosticReportText({
        user,
        syncReport,
        syncError,
        consoleError,
      }),
    [user, syncReport, syncError, consoleError]
  );

  return (
    <section
      role="alert"
      className="rounded-sm border border-[#e7b4ac] bg-[#fdf3ef] text-[#1c1b19]"
    >
      {/* Top Diagnostic Header */}
      <div className="flex flex-col gap-3 border-b border-[#eed2cc] px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5 min-w-0">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#92361e]" />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <strong className="font-bold text-[#92361e]">
                동기화 · 권한 오류 원인 진단
              </strong>
              <span aria-hidden="true" className="text-[#c59b94]">
                ·
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[#56423d]">
                {errorDetails.length > 0
                  ? `실패 ${errorDetails.length}건`
                  : parsedConsoleErr
                    ? `${parsedConsoleErr.operationType.toUpperCase()} 오류`
                    : '점검 필요'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#1c1b19] break-words">
              {summaryHeadline}
            </p>
            <p className="text-[11px] leading-relaxed text-[#56423d]">
              추정 원인: <strong className="text-[#92361e]">{primaryCauseHint}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void onRetrySync()}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-[#d6a298] bg-[#ffffff] px-2.5 py-1 text-[11px] font-semibold text-[#92361e] hover:bg-[#f8e7e3] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3 w-3 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? '재시도 중...' : '다시 동기화'}</span>
          </button>

          <button
            type="button"
            onClick={() => onCopyDiagnostic(diagnosticText)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-2.5 py-1 text-[11px] font-semibold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
          >
            {copiedDiagnostic ? (
              <>
                <Check className="h-3 w-3 shrink-0 text-[#41594c]" />
                <span className="text-[#41594c]">진단 복사됨</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 shrink-0" />
                <span>진단 리포트 복사</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-sm border border-[#e7b4ac] bg-[#ffffff] text-[#56423d] hover:text-[#92361e] transition-colors shrink-0"
            aria-label="오류 진단 닫기"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Environment & Identity Snapshot Grid */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 px-4 py-2.5 text-[11px] sm:grid-cols-3">
        <div className="min-w-0 space-y-0.5">
          <span className="block font-mono text-[10px] text-[#8a726c]">AUTH ACCOUNT</span>
          <p className="truncate font-mono text-[#1c1b19]">
            {env.email || '미로그인'}
          </p>
          <p className="text-[10px] text-[#56423d]">
            이메일 인증: {env.emailVerified ? '완료' : '미인증'} · 최고 관리자:{' '}
            {env.isAdmin ? '일치' : '불일치'}
          </p>
        </div>

        <div className="min-w-0 space-y-0.5">
          <span className="block font-mono text-[10px] text-[#8a726c]">HOST ENVIRONMENT</span>
          <p className="truncate font-mono text-[#1c1b19]">{env.hostname || 'unknown'}</p>
          <p
            className={`text-[10px] ${
              env.isPotentiallyStaleHost ? 'font-semibold text-[#92361e]' : 'text-[#56423d]'
            }`}
          >
            {env.environmentLabel}
          </p>
        </div>

        <div className="min-w-0 space-y-0.5">
          <span className="block font-mono text-[10px] text-[#8a726c]">FIRESTORE TARGET</span>
          <p className="truncate font-mono text-[#1c1b19]">{env.projectId}</p>
          <p className="truncate font-mono text-[10px] tabular-nums text-[#56423d]">
            DB: {env.databaseId} · {env.clientBuildTag}
          </p>
        </div>
      </div>

      {/* Per-App Failure Breakdown */}
      {errorDetails.length > 0 && (
        <div className="border-t border-[#eed2cc] px-4 py-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 py-1 text-[11px] font-semibold text-[#92361e] hover:underline whitespace-nowrap"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>
              실패 항목 상세 {errorDetails.length}건 {expanded ? '접기' : '펼쳐 보기'}
            </span>
          </button>

          {expanded && (
            <div className="mt-2 divide-y divide-[#eed2cc] border-t border-[#eed2cc]">
              {errorDetails.map((item) => (
                <div key={`${item.label}-${item.path}`} className="py-2 text-[11px] space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                    <span className="font-bold text-[#1c1b19]">
                      {item.label} → {item.path}
                    </span>
                    <span className="text-[10px] tabular-nums text-[#56423d]">
                      op: {item.operationType} · code: {item.errorCode} · 서버 문서:{' '}
                      {item.serverDocExists === null
                        ? '미확인'
                        : item.serverDocExists
                          ? '존재함'
                          : '없음'}
                    </span>
                  </div>
                  <p className="text-[#56423d] break-words">{item.probableCause}</p>
                  <p className="font-mono text-[10px] text-[#8a726c] break-all">
                    원본 오류: {item.rawMessage}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
