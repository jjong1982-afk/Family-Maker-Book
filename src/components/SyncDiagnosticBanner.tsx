import { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  RefreshCw,
  Stethoscope,
  X,
} from 'lucide-react';
import { parseFirestoreErrorInfo } from '../lib/firebase';
import {
  buildSyncDiagnosticReportText,
  buildSyncEnvironmentSnapshot,
  runWriteRuleDiagnosticProbe,
  SyncReport,
  WriteProbeReport,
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
  const [isProbing, setIsProbing] = useState(false);
  const [manualProbeReport, setManualProbeReport] = useState<WriteProbeReport | null>(null);

  const effectiveProbe = manualProbeReport ?? syncReport?.writeProbe ?? null;

  const handleRunProbe = async () => {
    setIsProbing(true);
    try {
      const report = await runWriteRuleDiagnosticProbe(user, 'manual');
      setManualProbeReport(report);
    } finally {
      setIsProbing(false);
    }
  };

  const env = useMemo(
    () => syncReport?.environment ?? buildSyncEnvironmentSnapshot(user),
    [syncReport, user]
  );

  const parsedConsoleErr = useMemo(
    () => (consoleError ? parseFirestoreErrorInfo(consoleError) : null),
    [consoleError]
  );

  const preflight = syncReport?.preflight;

  const primaryCauseHint = useMemo(() => {
    if (effectiveProbe) {
      return effectiveProbe.conclusion;
    }
    if (errorDetails.length > 0) {
      return errorDetails[0].probableCause;
    }
    if (parsedConsoleErr) {
      if (!parsedConsoleErr.authInfo.emailVerified) {
        return '로그인 계정의 이메일 인증이 확인되지 않았습니다.';
      }
      return `대상 경로(${parsedConsoleErr.path || 'Firestore'}) 쓰기 작업(${parsedConsoleErr.operationType})이 보안 규칙에서 거부되었습니다. ID 토큰·스키마·규칙 배포 상태를 확인해 주세요.`;
    }
    return '보안 규칙 적용 상태, ID 토큰 클레임(email_verified), 또는 문서 메타데이터(ownerUid · createdAt) 불일치 여부를 아래 진단 항목에서 확인하세요.';
  }, [effectiveProbe, errorDetails, parsedConsoleErr]);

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
        probeReport: effectiveProbe,
      }),
    [user, syncReport, syncError, consoleError, effectiveProbe]
  );

  const fmtReadBadge = (
    label: string,
    read: NonNullable<typeof preflight>['appsRead']
  ) => {
    if (read.source === 'error') {
      return `${label}: 오류 (${read.errorCode || 'unknown'})`;
    }
    if (read.source === 'cache-fallback') {
      return `${label}: 캐시 ${read.count ?? 0}건`;
    }
    return `${label}: 서버 ${read.count ?? 0}건`;
  };

  return (
    <section
      role="alert"
      className="rounded-sm border border-[#e7b4ac] bg-[#fdf3ef] text-[#1c1b19]"
    >
      {/* Top Diagnostic Header (text + dismiss only so buttons never clip or crowd) */}
      <div className="flex items-start justify-between gap-3 border-b border-[#eed2cc] px-4 py-3">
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
              진단 요약: <strong className="text-[#92361e]">{primaryCauseHint}</strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-sm border border-[#e7b4ac] bg-[#ffffff] text-[#56423d] hover:text-[#92361e] transition-colors shrink-0"
          aria-label="오류 진단 닫기"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Dedicated Full-Width Wrapping Action Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#eed2cc] bg-[#faeae4] px-4 py-2.5">
        <button
          type="button"
          disabled={isProbing || isSyncing}
          onClick={() => void handleRunProbe()}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#7b2d19] bg-[#92361e] px-3 py-1.5 text-xs font-semibold text-[#ffffff] hover:bg-[#7b2d19] disabled:opacity-60 transition-colors"
        >
          <Stethoscope className={`h-3.5 w-3.5 shrink-0 ${isProbing ? 'animate-pulse' : ''}`} />
          <span>
            {isProbing
              ? '규칙 진단 중...'
              : effectiveProbe
                ? '쓰기 권한 다시 진단'
                : '쓰기 권한 정밀 진단 실행'}
          </span>
        </button>

        <button
          type="button"
          disabled={isSyncing || isProbing}
          onClick={() => void onRetrySync()}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#d6a298] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#92361e] hover:bg-[#f8e7e3] disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? '재시도 중...' : '다시 동기화'}</span>
        </button>

        <button
          type="button"
          onClick={() => onCopyDiagnostic(diagnosticText)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] transition-colors"
        >
          {copiedDiagnostic ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-[#41594c]" />
              <span className="text-[#41594c]">진단 복사됨</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" />
              <span>진단 리포트 복사</span>
            </>
          )}
        </button>
      </div>

      {/* Step-by-Step Write Rule Diagnostic Probe Output */}
      {effectiveProbe && (
        <div className="border-b border-[#eed2cc] bg-[#fffaf8] px-4 py-3 text-[11px] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <strong className="font-bold text-[#1c1b19]">
                쓰기 권한 단계별 진단 결과
              </strong>
              <span className="font-mono text-[10px] font-semibold text-[#92361e]">
                [{effectiveProbe.trigger === 'auto' ? '자동 실행' : '수동 실행'}]
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#8a726c]">
              {effectiveProbe.ranAt}
            </span>
          </div>
          <p className="text-[#92361e] font-medium leading-relaxed break-words">
            결론: {effectiveProbe.conclusion}
          </p>
          {effectiveProbe.probes.length > 0 && (
            <div className="divide-y divide-[#f2ded9] border-t border-[#f2ded9]">
              {effectiveProbe.probes.map((probe) => (
                <div
                  key={probe.id}
                  className="flex flex-col gap-0.5 py-1.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-[#1c1b19]">
                      {probe.label}
                    </span>
                    {probe.status === 'pass' && probe.note && (
                      <p className="font-mono text-[10px] text-[#41594c] break-all">
                        {probe.note}
                      </p>
                    )}
                    {probe.status === 'fail' && probe.errorMessage && (
                      <p className="font-mono text-[10px] text-[#92361e] break-all">
                        {probe.errorCode ? `[${probe.errorCode}] ` : ''}
                        {probe.errorMessage}
                      </p>
                    )}
                    {probe.status === 'pass' && !probe.note && probe.cleanedUp === false && (
                      <p className="font-mono text-[10px] text-[#92361e] break-all">
                        임시 문서 정리 실패: {probe.cleanupError}
                      </p>
                    )}
                  </div>
                  <span
                    className={`font-mono text-[10px] font-bold shrink-0 ${
                      probe.status === 'pass' ? 'text-[#41594c]' : 'text-[#92361e]'
                    }`}
                  >
                    {probe.status === 'pass'
                      ? probe.note
                        ? '통과'
                        : probe.cleanedUp
                          ? '통과 (정리 완료)'
                          : '통과 (정리 필요)'
                      : '거부됨'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Environment & Identity Snapshot Grid */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 px-4 py-2.5 text-[11px] sm:grid-cols-3">
        <div className="min-w-0 space-y-0.5">
          <span className="block font-mono text-[10px] text-[#8a726c]">AUTH &amp; ID TOKEN</span>
          <p className="truncate font-mono text-[#1c1b19]">
            {env.email || '미로그인'}
          </p>
          <p className="text-[10px] text-[#56423d]">
            인증: {env.emailVerified ? '완료' : '미인증'} · 최고 관리자:{' '}
            {env.isAdmin ? '일치' : '불일치'}
            {preflight
              ? ` · 토큰갱신: ${preflight.tokenClaims.refreshed ? '성공' : '캐시'}`
              : ''}
          </p>
        </div>

        <div className="min-w-0 space-y-0.5">
          <span className="block font-mono text-[10px] text-[#8a726c]">
            HOST &amp; PREFLIGHT
          </span>
          <p className="truncate font-mono text-[#1c1b19]">{env.hostname || 'unknown'}</p>
          <p className="text-[10px] tabular-nums text-[#56423d]">
            {env.environmentLabel}
            {preflight
              ? ` · 스키마 위반 ${preflight.schemaPreflight.failedCount}/${preflight.schemaPreflight.checkedCount}건`
              : ''}
          </p>
        </div>

        <div className="min-w-0 space-y-0.5">
          <span className="block font-mono text-[10px] text-[#8a726c]">FIRESTORE TARGET</span>
          <p className="truncate font-mono text-[#1c1b19]">{env.projectId}</p>
          <p className="truncate font-mono text-[10px] tabular-nums text-[#56423d]">
            {preflight
              ? `${fmtReadBadge('/apps', preflight.appsRead)} · ${fmtReadBadge('/showcase', preflight.showcaseRead)}`
              : `DB: ${env.databaseId} · ${env.clientBuildTag}`}
          </p>
        </div>
      </div>

      {/* Build Tag & Named DB Reference Line */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 border-t border-[#f2ded9] px-4 py-1.5 font-mono text-[10px] tabular-nums text-[#8a726c]">
        <span>BUILD: {env.clientBuildTag}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">DB: {env.databaseId}</span>
        {preflight?.tokenClaims.claimEmail !== undefined && preflight.tokenClaims.claimEmail !== null && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              CLAIM: {preflight.tokenClaims.claimEmail} (verified=
              {String(preflight.tokenClaims.claimEmailVerified)})
            </span>
          </>
        )}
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
                      op: {item.operationType} · code: {item.errorCode} · 서버조회:{' '}
                      {item.serverReadStatus === 'error'
                        ? '거부됨'
                        : item.serverDocExists === null
                          ? '미확인'
                          : item.serverDocExists
                            ? '존재함'
                            : '없음'}
                    </span>
                  </div>
                  <p className="text-[#56423d] break-words">{item.probableCause}</p>
                  {item.schemaViolations && item.schemaViolations.length > 0 && (
                    <p className="font-mono text-[10px] text-[#92361e] break-all">
                      스키마 위반: {item.schemaViolations.join(', ')}
                    </p>
                  )}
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
