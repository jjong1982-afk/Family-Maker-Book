import { ChangeEvent, FormEvent, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  BuilderRole,
  CreatorType,
  getNextBuilderNumber,
  getSafeImageSrc,
  inferCreator,
  isPublicDeployLinkPrivate,
  ManagedProject,
  ProjectFilterGroup,
  ProjectScreenshot,
  ProjectTheme,
  PUBLISH_PLATFORM_PRESETS,
  sanitizeProjectId,
  TOOL_PRESETS,
} from '../data/projects';
import { parseFirestoreErrorInfo } from '../lib/firebase';
import { compressImageToDataUrl } from '../utils/adminHelpers';

interface ProjectEditFormModalProps {
  initial: ManagedProject;
  existingProjects?: ManagedProject[];
  isNew: boolean;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (project: ManagedProject) => Promise<void>;
}

export function ProjectEditFormModal({
  initial,
  existingProjects = [],
  isNew,
  busy,
  error,
  onCancel,
  onSubmit,
}: ProjectEditFormModalProps) {
  const [form, setForm] = useState<ManagedProject>(initial);
  const [autoNumberEnabled, setAutoNumberEnabled] = useState(isNew);
  const [highlightsText, setHighlightsText] = useState(initial.highlights.join('\n'));
  const [tagsText, setTagsText] = useState(initial.tags.join(', '));
  const [customTool, setCustomTool] = useState('');
  const [newShotUrl, setNewShotUrl] = useState('');
  const [newShotLabel, setNewShotLabel] = useState('');
  const [newShotCaption, setNewShotCaption] = useState('');
  const [newShotLayout, setNewShotLayout] = useState<'card' | 'tall-mobile' | 'tall-desktop'>(
    'card'
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  const toggleTool = (tool: string) => {
    setForm((prev) => ({
      ...prev,
      tools: prev.tools.includes(tool)
        ? prev.tools.filter((t) => t !== tool)
        : [...prev.tools, tool],
    }));
  };

  const addCustomTool = () => {
    const trimmed = customTool.trim();
    if (!trimmed) return;
    if (!form.tools.includes(trimmed)) {
      setForm((prev) => ({ ...prev, tools: [...prev.tools, trimmed] }));
    }
    setCustomTool('');
  };

  const handleBuilderChange = (builder: BuilderRole) => {
    const nextCreator = inferCreator(builder);
    setForm((prev) => ({
      ...prev,
      builder,
      creator: nextCreator,
      number:
        isNew && autoNumberEnabled
          ? getNextBuilderNumber(existingProjects, builder, nextCreator)
          : prev.number,
    }));
  };

  const handleCreatorChange = (creator: CreatorType) => {
    setForm((prev) => ({
      ...prev,
      creator,
      number:
        isNew && autoNumberEnabled
          ? getNextBuilderNumber(existingProjects, prev.builder, creator)
          : prev.number,
    }));
  };

  const handleAddShotFromUrl = () => {
    const raw = newShotUrl.trim();
    if (!raw) return;
    const safeUrl = getSafeImageSrc(raw);
    if (!safeUrl) {
      setUploadError('이미지 경로는 /assets/... 또는 https://, http:// 형식만 허용됩니다.');
      return;
    }
    setUploadError(null);
    const shot: ProjectScreenshot = {
      id: `shot-${Date.now()}`,
      dataUrl: safeUrl,
      label: newShotLabel.trim() || `화면 ${form.screenshots.length + 1}`,
      caption: newShotCaption.trim() || `${form.name || '앱'} 화면`,
      layout: newShotLayout,
    };
    setForm((prev) => ({ ...prev, screenshots: [...prev.screenshots, shot] }));
    setNewShotUrl('');
    setNewShotLabel('');
    setNewShotCaption('');
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const shot: ProjectScreenshot = {
        id: `shot-${Date.now()}`,
        dataUrl,
        label: newShotLabel.trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 20),
        caption: newShotCaption.trim() || `${form.name || '앱'} 스크린샷`,
        layout: newShotLayout,
      };
      setForm((prev) => ({ ...prev, screenshots: [...prev.screenshots, shot] }));
      setNewShotLabel('');
      setNewShotCaption('');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : '이미지 처리에 실패했습니다.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedHighlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    const cleanedTags = tagsText
      .split(',')
      .map((s) => s.trim().replace(/^#/, ''))
      .filter(Boolean)
      .slice(0, 12);

    void onSubmit({
      ...form,
      id: sanitizeProjectId(form.id),
      highlights: cleanedHighlights,
      tags: cleanedTags,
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
        className="flex max-h-[92dvh] w-full max-w-3xl min-w-0 flex-col overflow-hidden rounded-lg border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-2xl [word-break:keep-all]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd9cb] bg-[#f8f3ef] px-4 py-3.5 sm:px-5 shrink-0">
          <h3 className="min-w-0 truncate text-sm sm:text-base font-bold text-[#1c1b19]">
            {isNew ? '새 앱 등록 (/apps + /showcase)' : `앱 수정 · ${form.name}`}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#ece7e3] text-[#56423d]"
            aria-label="편집 창 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6 text-xs min-w-0">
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
                  저장 권한 오류 ({parsed.operationType} · {parsed.path || 'apps'})
                </p>
                <p className="text-[11px] text-[#56423d] break-words">{parsed.error}</p>
                <p className="font-mono text-[10px] text-[#8a726c]">
                  계정: {parsed.authInfo.email || '미로그인'} · 인증:{' '}
                  {parsed.authInfo.emailVerified ? '완료' : '미인증'}
                </p>
              </div>
            );
          })()}

          {/* Private Management Section (/apps only) */}
          <section className="rounded-sm border border-[#d6c9c2] bg-[#f8f3ef] p-3.5 sm:p-4 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#e6e2de] pb-2.5">
              <span className="font-mono text-[11px] font-bold text-[#92361e]">
                비공개 관리 정보 (/apps 전용 · 공개 전시관 미노출)
              </span>
              <label className="inline-flex items-center gap-2 font-semibold text-[#1c1b19] cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="accent-[#41594c]"
                />
                <span>공개 전시관(/showcase)에 진열</span>
              </label>
            </div>

            {/* Publish Platform One-Click Buttons + Custom Input */}
            <div className="space-y-2">
              <label className="block font-mono text-[11px] font-bold text-[#1c1b19]">
                퍼블리쉬 위치 (배포 플랫폼)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PUBLISH_PLATFORM_PRESETS.map((preset) => {
                  const selected = form.publishPlatform === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm({ ...form, publishPlatform: preset })}
                      className={`rounded-sm border px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors ${
                        selected
                          ? 'border-[#92361e] bg-[#92361e] font-bold text-[#fdf8f5]'
                          : 'border-[#dfd9cb] bg-[#ffffff] text-[#56423d] hover:border-[#92361e]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={form.publishPlatform}
                onChange={(e) => setForm({ ...form, publishPlatform: e.target.value })}
                placeholder="퍼블리쉬 위치 직접 입력 (예: AI Studio, Vercel, Cloudflare Pages 등)"
                className={inputClass}
              />
            </div>

            {/* 2x2 Platform-Separated Account Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* AI Studio */}
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 space-y-2">
                <span className="block font-mono text-[10px] font-bold text-[#92361e]">
                  AI STUDIO
                </span>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    AI Studio 계정
                  </label>
                  <input
                    type="text"
                    value={form.aiStudioAccount}
                    onChange={(e) => setForm({ ...form, aiStudioAccount: e.target.value })}
                    placeholder="예: parksuna278@gmail.com"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    연결 전화번호 (선택)
                  </label>
                  <input
                    type="text"
                    value={form.phoneNumber}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                    placeholder="예: 010-0000-0000"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* GitHub */}
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 space-y-2">
                <span className="block font-mono text-[10px] font-bold text-[#1c1b19]">
                  GITHUB
                </span>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    GitHub 계정
                  </label>
                  <input
                    type="text"
                    value={form.githubAccount}
                    onChange={(e) => setForm({ ...form, githubAccount: e.target.value })}
                    placeholder="예: jjong1982@gmail.com"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    GitHub 저장소 (선택)
                  </label>
                  <input
                    type="text"
                    value={form.githubRepo}
                    onChange={(e) => setForm({ ...form, githubRepo: e.target.value })}
                    placeholder="예: username/repo-name"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Vercel */}
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 space-y-2">
                <span className="block font-mono text-[10px] font-bold text-[#41594c]">
                  VERCEL
                </span>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    Vercel 계정
                  </label>
                  <input
                    type="text"
                    value={form.vercelAccount}
                    onChange={(e) => setForm({ ...form, vercelAccount: e.target.value })}
                    placeholder="예: jjong1982@gmail.com"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    Vercel 프로젝트명
                  </label>
                  <input
                    type="text"
                    value={form.vercelProject}
                    onChange={(e) => setForm({ ...form, vercelProject: e.target.value })}
                    placeholder="예: puretrack-filter-manager"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Firebase */}
              <div className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-3 space-y-2">
                <span className="block font-mono text-[10px] font-bold text-[#735b20]">
                  FIREBASE
                </span>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    Firebase 계정
                  </label>
                  <input
                    type="text"
                    value={form.firebaseAccount}
                    onChange={(e) => setForm({ ...form, firebaseAccount: e.target.value })}
                    placeholder="예: jjong1982@gmail.com"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                    Firebase 프로젝트 ID
                  </label>
                  <input
                    type="text"
                    value={form.firebaseProjectId}
                    onChange={(e) => setForm({ ...form, firebaseProjectId: e.target.value })}
                    placeholder="예: ai-studio-applet-webapp-e8181"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  기타 Google 계정 (선택 · 위 플랫폼 외 보조 계정)
                </label>
                <input
                  type="text"
                  value={form.googleAccount}
                  onChange={(e) => setForm({ ...form, googleAccount: e.target.value })}
                  placeholder="위 4개 플랫폼과 별도로 쓰는 Google 계정이 있을 때만 입력"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="min-w-0 sm:col-span-2">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  아키텍처 · 운영 메모
                </label>
                <textarea
                  rows={2}
                  value={form.architectureNote}
                  onChange={(e) => setForm({ ...form, architectureNote: e.target.value })}
                  placeholder="기술 스택, DB 구조, 운영 유의사항 등 비공개 메모"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Public Showcase Information */}
          <section className="space-y-4">
            <p className="font-mono text-[11px] font-bold text-[#41594c]">
              기본 정보 & 공개 전시관 정보 (/showcase)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="min-w-0 md:col-span-5">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  문서 ID (영문/숫자/하이픈)
                </label>
                <input
                  type="text"
                  required
                  disabled={!isNew}
                  value={form.id}
                  onChange={(e) => setForm({ ...form, id: e.target.value })}
                  className={`${inputClass} font-mono disabled:bg-[#f2ede9]`}
                />
              </div>
              <div className="min-w-0 md:col-span-3">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <label className="block font-mono text-[10px] text-[#56423d]">
                    번호 (J-/S-)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoNumberEnabled(true);
                      setForm((prev) => ({
                        ...prev,
                        number: getNextBuilderNumber(existingProjects, prev.builder, prev.creator),
                      }));
                    }}
                    className="font-mono text-[10px] font-bold text-[#92361e] hover:underline"
                  >
                    자동 추천
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={form.number}
                  onChange={(e) => {
                    setAutoNumberEnabled(false);
                    setForm({ ...form, number: e.target.value });
                  }}
                  placeholder="J-07 / S-08"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="min-w-0 md:col-span-4">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">테마</label>
                <select
                  value={form.theme}
                  onChange={(e) => setForm({ ...form, theme: e.target.value as ProjectTheme })}
                  className={inputClass}
                >
                  <option value="study">study (따뜻한 노트)</option>
                  <option value="zami">zami (다크 명리)</option>
                  <option value="edu">edu (아이스 블루)</option>
                  <option value="market">market (세이지 그린)</option>
                  <option value="pdf">pdf (데스크톱 유틸)</option>
                  <option value="family">family (아카이브)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">앱 이름</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={`${inputClass} font-semibold`}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  카테고리 라벨
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">분류</label>
                <select
                  value={form.filterGroup}
                  onChange={(e) =>
                    setForm({ ...form, filterGroup: e.target.value as ProjectFilterGroup })
                  }
                  className={inputClass}
                >
                  <option value="웹 앱">웹 앱</option>
                  <option value="Windows 앱">Windows 앱</option>
                  <option value="주니어 빌더">주니어 빌더</option>
                </select>
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  제작 빌더
                </label>
                <select
                  value={form.builder}
                  onChange={(e) => handleBuilderChange(e.target.value as BuilderRole)}
                  className={inputClass}
                >
                  <option value="수석 빌더 (Lead Builder)">수석 빌더 (Lead Builder)</option>
                  <option value="주니어 빌더 (Junior Builder)">주니어 빌더 (Junior Builder)</option>
                  <option value="함께 제작 (Lead & Junior)">함께 제작 (Lead & Junior)</option>
                </select>
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  제작자 코드 (creator)
                </label>
                <select
                  value={form.creator}
                  onChange={(e) => handleCreatorChange(e.target.value as CreatorType)}
                  className={`${inputClass} font-mono`}
                >
                  <option value="me">me (수석 빌더)</option>
                  <option value="junior">junior (주니어 빌더)</option>
                  <option value="together">together (함께 제작)</option>
                </select>
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  상태 표시
                </label>
                <input
                  type="text"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  제작 시작일
                </label>
                <input
                  type="text"
                  value={form.startedAt}
                  onChange={(e) => setForm({ ...form, startedAt: e.target.value })}
                  placeholder="2026.11.24"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  최근 수정일
                </label>
                <input
                  type="text"
                  value={form.updatedAt}
                  onChange={(e) => setForm({ ...form, updatedAt: e.target.value })}
                  placeholder="2026.11.29"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  {isPublicDeployLinkPrivate(form)
                    ? '배포 URL (/apps 콘솔 전용 · 전시관 비공개)'
                    : '공개 라이브 URL'}
                </label>
                <input
                  type="url"
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  placeholder="https://..."
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  비공개/대기 시 안내 문구
                </label>
                <input
                  type="text"
                  value={form.linkNote}
                  onChange={(e) => setForm({ ...form, linkNote: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="block font-mono text-[10px] text-[#56423d] mb-1">요약 설명</label>
              <textarea
                rows={2}
                required
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label className="block font-mono text-[10px] text-[#56423d] mb-1">제작 목적</label>
              <textarea
                rows={2}
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  주요 특징 (줄바꿈으로 구분, 최대 10개)
                </label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label className="block font-mono text-[10px] text-[#56423d] mb-1">
                  태그 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="웹 앱, 아카이브, 에듀테크"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Tool Presets (Includes AI Studio) */}
            <div className="space-y-2">
              <label className="block font-mono text-[10px] text-[#56423d]">
                활용 도구 프리셋 (클릭하여 선택/해제)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TOOL_PRESETS.map((tool) => {
                  const selected = form.tools.includes(tool);
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => toggleTool(tool)}
                      className={`rounded-xs border px-2.5 py-1 font-mono text-[11px] whitespace-nowrap transition-colors ${
                        selected
                          ? 'border-[#41594c] bg-[#41594c] font-bold text-[#fdf8f5]'
                          : 'border-[#e6e2de] bg-[#ffffff] text-[#56423d] hover:border-[#41594c]'
                      }`}
                    >
                      {tool}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customTool}
                  onChange={(e) => setCustomTool(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomTool();
                    }
                  }}
                  placeholder="직접 도구 추가 입력"
                  className={`${inputClass} sm:flex-1`}
                />
                <button
                  type="button"
                  onClick={addCustomTool}
                  className="shrink-0 rounded-sm border border-[#dfd9cb] bg-[#f8f3ef] px-3 py-2 text-xs font-semibold text-[#1c1b19] whitespace-nowrap"
                >
                  도구 추가
                </button>
              </div>
              {form.tools.length > 0 && (
                <p className="font-mono text-[11px] text-[#56423d]">
                  선택됨: {form.tools.join(' · ')}
                </p>
              )}
            </div>

            {/* Screenshots Manager (Preserves existing screenshots safely) */}
            <div className="space-y-3 border-t border-[#e6e2de] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[#1c1b19]">
                  스크린샷 ({form.screenshots.length}장)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#dfd9cb] bg-[#f8f3ef] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:bg-[#ece7e3] whitespace-nowrap">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>이미지 파일 추가</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleFileUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
              {uploadError && <p className="text-[#92361e]">{uploadError}</p>}

              {form.screenshots.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {form.screenshots.map((s, idx) => (
                    <div
                      key={s.id}
                      className="min-w-0 rounded-sm border border-[#e6e2de] bg-[#ffffff] p-2 space-y-1.5"
                    >
                      <div className="relative h-24 overflow-hidden rounded-xs bg-[#f8f3ef]">
                        <img
                          src={s.dataUrl}
                          alt={s.caption || s.label || '스크린샷'}
                          className="h-full w-full object-cover object-top"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              screenshots: prev.screenshots.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#171614]/80 text-white"
                          aria-label="스크린샷 제거"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="truncate font-mono text-[10px] font-bold text-[#1c1b19]">
                        {s.label || `화면 ${idx + 1}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 rounded-sm border border-dashed border-[#dfd9cb] bg-[#f8f3ef]/60 p-3">
                <input
                  type="text"
                  value={newShotUrl}
                  onChange={(e) => setNewShotUrl(e.target.value)}
                  placeholder="이미지 경로/URL (/assets/...)"
                  className={`${inputClass} md:col-span-2`}
                />
                <input
                  type="text"
                  value={newShotLabel}
                  onChange={(e) => setNewShotLabel(e.target.value)}
                  placeholder="라벨 (예: 홈 화면)"
                  className={inputClass}
                />
                <select
                  value={newShotLayout}
                  onChange={(e) =>
                    setNewShotLayout(
                      e.target.value as 'card' | 'tall-mobile' | 'tall-desktop'
                    )
                  }
                  className={inputClass}
                >
                  <option value="card">일반 카드</option>
                  <option value="tall-mobile">모바일 긴 화면</option>
                  <option value="tall-desktop">데스크톱 긴 화면</option>
                </select>
                <input
                  type="text"
                  value={newShotCaption}
                  onChange={(e) => setNewShotCaption(e.target.value)}
                  placeholder="스크린샷 설명 문구"
                  className={`${inputClass} md:col-span-3`}
                />
                <button
                  type="button"
                  onClick={handleAddShotFromUrl}
                  className="rounded-sm border border-[#dfd9cb] bg-[#ffffff] px-3 py-2 text-xs font-semibold text-[#1c1b19] hover:border-[#92361e] whitespace-nowrap"
                >
                  URL 추가
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#dfd9cb] bg-[#f4f0e8] px-4 py-3 sm:px-5 sm:py-3.5 shrink-0">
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
            {busy ? '저장 중...' : 'Firestore 원자적 저장 (/apps + /showcase)'}
          </button>
        </div>
      </form>
    </div>
  );
}
