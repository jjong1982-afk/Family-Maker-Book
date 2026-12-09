import { FormEvent, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { parseFirestoreErrorInfo } from '../lib/firebase';
import {
  ACCOUNT_PLATFORM_OPTIONS,
  AccountRecord,
  sanitizeAccountId,
} from '../utils/accountDirectory';

interface AccountEditModalProps {
  initial: AccountRecord;
  isNew: boolean;
  hasSavedRecord: boolean;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (record: AccountRecord) => Promise<void>;
  onDelete?: (accountId: string) => Promise<void>;
}

export function AccountEditModal({
  initial,
  isNew,
  hasSavedRecord,
  busy,
  error,
  onCancel,
  onSave,
  onDelete,
}: AccountEditModalProps) {
  const [form, setForm] = useState<AccountRecord>(initial);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const togglePlatform = (platform: string) => {
    setForm((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter((p) => p !== platform)
        : [...prev.platforms, platform],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = form.email.trim().toLowerCase();
    void onSave({
      ...form,
      id: isNew ? sanitizeAccountId(cleanEmail) : sanitizeAccountId(form.id || cleanEmail),
      email: cleanEmail,
    });
  };

  const inputClass =
    'w-full min-w-0 rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-2 text-xs leading-normal text-[#1c1b19] placeholder:text-[#8a726c] focus:border-[#92361e] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-[58] flex items-center justify-center bg-[#171614]/70 p-2 sm:p-5"
      onClick={onCancel}
    >
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90dvh] w-full max-w-xl min-w-0 flex-col overflow-hidden rounded-lg border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-2xl [word-break:keep-all]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd9cb] bg-[#f8f3ef] px-4 py-3.5 sm:px-5 shrink-0">
          <div className="min-w-0">
            <h3 className="truncate text-sm sm:text-base font-bold text-[#1c1b19]">
              {isNew ? '새 아이디 등록 (/accounts)' : `아이디 정보 수정 · ${form.email}`}
            </h3>
            <p className="mt-0.5 text-[11px] text-[#56423d]">
              인증 전화번호, 복구 이메일, 운영 메모는 관리자 콘솔에만 비공개 저장됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d]"
            aria-label="아이디 편집 창 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs min-w-0">
          {error && (() => {
            const parsed = parseFirestoreErrorInfo(error);
            if (!parsed) {
              return (
                <div className="rounded-sm border border-[#e7b4ac] bg-[#fdf3ef] p-3 text-[#92361e]">
                  {error}
                </div>
              );
            }
            return (
              <div className="rounded-sm border border-[#e7b4ac] bg-[#fdf3ef] p-3 text-[#92361e] space-y-1">
                <p className="font-bold">
                  저장 권한 오류 ({parsed.operationType} · {parsed.path || 'accounts'})
                </p>
                <p className="text-[11px] text-[#56423d] break-words">{parsed.error}</p>
                <p className="font-mono text-[10px] text-[#8a726c]">
                  계정: {parsed.authInfo.email || '미로그인'} · 인증:{' '}
                  {parsed.authInfo.emailVerified ? '완료' : '미인증'}
                </p>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0 sm:col-span-2">
              <label className="block font-mono text-[10px] font-bold text-[#56423d] mb-1">
                계정 이메일 (아이디)
              </label>
              <input
                type="email"
                required
                disabled={!isNew}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="예: parksuna278@gmail.com"
                className={`${inputClass} font-mono disabled:bg-[#f2ede9]`}
              />
            </div>

            <div className="min-w-0">
              <label className="block font-mono text-[10px] font-bold text-[#56423d] mb-1">
                담당자 · 용도 구분
              </label>
              <input
                type="text"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="예: 수석 빌더 · AI Studio / Firebase"
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label className="block font-mono text-[10px] font-bold text-[#56423d] mb-1">
                2단계 인증 (2FA) 전화번호
              </label>
              <input
                type="text"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="예: 010-1234-5678"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div className="min-w-0 sm:col-span-2">
              <label className="block font-mono text-[10px] font-bold text-[#56423d] mb-1">
                복구 이메일
              </label>
              <input
                type="text"
                value={form.recoveryEmail}
                onChange={(e) => setForm({ ...form, recoveryEmail: e.target.value })}
                placeholder="예: jjong1982@gmail.com"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[10px] font-bold text-[#56423d]">
              사용 플랫폼 (클릭하여 선택)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ACCOUNT_PLATFORM_OPTIONS.map((platform) => {
                const selected = form.platforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`rounded-sm border px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors ${
                      selected
                        ? 'border-[#41594c] bg-[#41594c] font-bold text-[#fdf8f5]'
                        : 'border-[#dfd9cb] bg-[#ffffff] text-[#56423d] hover:border-[#41594c]'
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0">
            <label className="block font-mono text-[10px] font-bold text-[#56423d] mb-1">
              계정 운영 메모
            </label>
            <textarea
              rows={3}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="주 용도, 퍼블리쉬 계정 여부, 결제/인증 특이사항 등 비공개 메모"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dfd9cb] bg-[#f4f0e8] px-4 py-3 sm:px-5 sm:py-3.5 shrink-0">
          <div>
            {!isNew && hasSavedRecord && onDelete && (
              confirmDelete ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onDelete(form.id)}
                  className="inline-flex items-center gap-1 rounded-sm bg-[#93000a] px-3 py-2 text-xs font-bold text-white hover:bg-[#b31b24] whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>저장된 메모 삭제 확인</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#e6e2de] bg-[#ffffff] px-3 py-2 text-xs font-semibold text-[#8a726c] hover:border-[#93000a] hover:text-[#93000a] whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>메모 삭제</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-4 py-2 text-xs font-semibold text-[#56423d] whitespace-nowrap"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-sm bg-[#92361e] px-4 sm:px-5 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {busy ? '저장 중...' : 'Firestore 저장 (/accounts)'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
