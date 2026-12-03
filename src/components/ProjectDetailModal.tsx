import { useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  Maximize2,
  Share2,
  X,
} from 'lucide-react';
import {
  getSafeExternalUrl,
  PORTFOLIO_BRAND,
  PortfolioProject,
  ProjectScreenshot,
} from '../data/projects';
import { getBuilderShortTag } from '../utils/showcaseFilters';
import { buildProjectShareUrl, shareLinkWithFallback } from '../utils/shareUtils';
import { AppMiniLogo } from './AppMiniLogo';

interface ProjectDetailModalProps {
  project: PortfolioProject;
  isLightboxOpen?: boolean;
  onClose: () => void;
  onZoomScreenshot: (shots: ProjectScreenshot[], index: number) => void;
}

export function ProjectDetailModal({
  project,
  isLightboxOpen = false,
  onClose,
  onZoomScreenshot,
}: ProjectDetailModalProps) {
  const [shotIdx, setShotIdx] = useState(0);
  const [sharedFeedback, setSharedFeedback] = useState<'shared' | 'copied' | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const shots = project.screenshots;
  const safeIdx = Math.min(shotIdx, Math.max(0, shots.length - 1));
  const activeShot = shots[safeIdx] ?? null;
  const safeLink = getSafeExternalUrl(project.link);
  const safePendingUrl = getSafeExternalUrl(project.pendingUrl);

  const handleShareProject = async () => {
    const shareUrl = buildProjectShareUrl(project.id);
    const outcome = await shareLinkWithFallback({
      title: `[온가족 메이커북] ${project.name}`,
      text: `${project.number} · ${project.summary}`,
      url: shareUrl,
    });
    if (outcome !== 'cancelled') {
      setSharedFeedback(outcome);
      window.setTimeout(() => setSharedFeedback(null), 2000);
    }
  };

  useEffect(() => {
    const handleArrow = (e: KeyboardEvent) => {
      if (isLightboxOpen || shots.length <= 1) return;
      if (e.key === 'ArrowRight') {
        setShotIdx((prev) => (prev + 1) % shots.length);
      } else if (e.key === 'ArrowLeft') {
        setShotIdx((prev) => (prev - 1 + shots.length) % shots.length);
      }
    };
    window.addEventListener('keydown', handleArrow);
    return () => window.removeEventListener('keydown', handleArrow);
  }, [isLightboxOpen, shots.length]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (shots.length <= 1 || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 40) {
      if (diff < 0) {
        setShotIdx((safeIdx + 1) % shots.length);
      } else {
        setShotIdx((safeIdx - 1 + shots.length) % shots.length);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#171614]/65 backdrop-blur-sm p-0 sm:p-6 lg:p-8"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-[1160px] flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#dfd9cb] bg-[#fdfcf9] text-[#1c1b19] shadow-[0_20px_50px_rgba(23,22,20,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden pt-2 pb-0.5 bg-[#fdfcf9]">
          <div className="mx-auto h-1 w-10 rounded-full bg-[#dfd9cb]" />
        </div>

        {/* Top Specimen Sheet Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd9cb] bg-[#fdfcf9] px-4 sm:px-8 py-3 sm:py-4 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <AppMiniLogo project={project} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[10px] text-[#8a726c]">
                <span className="font-bold text-[#92361e]">SPEC {project.number}</span>
                <span>·</span>
                <span className="truncate">{project.type}</span>
              </div>
              <h2 className="truncate text-base sm:text-xl font-bold text-[#1c1b19]">
                {project.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleShareProject()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#dfd9cb] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] transition-colors whitespace-nowrap"
              aria-label="이 작품 공유하기"
            >
              {sharedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#41594c]" />
                  <span className="text-[#41594c]">
                    {sharedFeedback === 'shared' ? '공유됨!' : '링크 복사됨!'}
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#92361e]" />
                  <span className="hidden xs:inline sm:inline">공유</span>
                </>
              )}
            </button>
            {activeShot && (
              <button
                type="button"
                onClick={() => onZoomScreenshot(shots, safeIdx)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#e6e2de] bg-[#f2ede9] px-3 py-1.5 text-xs font-semibold text-[#1c1b19] hover:bg-[#e6e2de] transition-colors"
                aria-label="스크린샷 크게 보기"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">크게 보기</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f2ede9] text-[#56423d] hover:bg-[#ffdad6] hover:text-[#93000a] transition-colors"
              aria-label="모달 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Upper Drafting Grid Viewer Stage (Touch-Swipe Enabled) */}
          {activeShot ? (
            <section
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative flex flex-col items-center border-b border-[#e6e2de] bg-[#f7f4ee] px-3 sm:px-8 pt-5 pb-6 overflow-hidden"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  backgroundImage: 'radial-gradient(#dfd9cb 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              />

              {/* Screen Tab Switcher */}
              {shots.length > 1 && (
                <div className="relative z-10 w-full max-w-4xl overflow-x-auto no-scrollbar pb-1.5">
                  <div className="mx-auto flex w-max items-center gap-1 rounded-xl bg-[#ede8df]/90 p-1">
                    {shots.map((s, idx) => {
                      const active = idx === safeIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setShotIdx(idx)}
                          className={`min-h-[34px] rounded-lg px-3 py-1 font-mono text-[11px] whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#fdfcf9] font-bold text-[#92361e] shadow-xs'
                              : 'text-[#56423d] hover:text-[#1c1b19]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')} {s.label || `화면 ${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Device / Browser Frame + Arrows */}
              <div className="relative z-10 mt-3.5 flex w-full max-w-4xl items-center justify-between gap-1.5 sm:gap-5">
                {shots.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setShotIdx((safeIdx - 1 + shots.length) % shots.length)}
                    className="group flex flex-col items-center gap-1 p-1 text-[#56423d] hover:text-[#92361e] shrink-0 transition-colors"
                    aria-label="이전 스크린샷"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd9cb] bg-[#fdfcf9] shadow-xs group-hover:bg-[#ffdbd2]">
                      <ChevronLeft className="h-5 w-5" />
                    </span>
                    <span className="hidden md:block font-mono text-[10px]">PREV</span>
                  </button>
                ) : (
                  <div className="hidden sm:block w-10 shrink-0" />
                )}

                <div className="flex flex-1 justify-center">
                  {activeShot.layout === 'tall-mobile' ? (
                    <div className="relative w-full max-w-[330px] overflow-hidden rounded-[28px] border-[6px] border-[#1c1b19] bg-white shadow-[0_16px_36px_rgba(23,22,20,0.18)]">
                      <div className="h-[430px] overflow-y-auto">
                        <img
                          src={activeShot.dataUrl}
                          alt={activeShot.caption || `${project.name} 화면`}
                          decoding="async"
                          className="block h-auto w-full"
                        />
                      </div>
                    </div>
                  ) : activeShot.layout === 'tall-desktop' ? (
                    <div className="relative w-full max-w-[640px] overflow-hidden rounded-lg border-2 border-[#1c1b19]/85 bg-white shadow-[0_16px_36px_rgba(23,22,20,0.16)]">
                      <div className="flex h-5 items-center gap-1.5 border-b border-[#e5e2d9] bg-[#f4f1e9] px-3">
                        <span className="h-2 w-2 rounded-full bg-[#e06c53]" />
                        <span className="h-2 w-2 rounded-full bg-[#e3b341]" />
                        <span className="h-2 w-2 rounded-full bg-[#3fb950]" />
                      </div>
                      <div className="h-[420px] overflow-y-auto">
                        <img
                          src={activeShot.dataUrl}
                          alt={activeShot.caption || `${project.name} 화면`}
                          decoding="async"
                          className="block h-auto w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-lg border border-[#dfd9cb] bg-white shadow-[0_12px_28px_rgba(23,22,20,0.12)]">
                      <img
                        src={activeShot.dataUrl}
                        alt={activeShot.caption || `${project.name} 화면`}
                        decoding="async"
                        className="block max-h-[430px] w-auto object-contain"
                      />
                    </div>
                  )}
                </div>

                {shots.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setShotIdx((safeIdx + 1) % shots.length)}
                    className="group flex flex-col items-center gap-1 p-1 text-[#56423d] hover:text-[#92361e] shrink-0 transition-colors"
                    aria-label="다음 스크린샷"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd9cb] bg-[#fdfcf9] shadow-xs group-hover:bg-[#ffdbd2]">
                      <ChevronRight className="h-5 w-5" />
                    </span>
                    <span className="hidden md:block font-mono text-[10px]">NEXT</span>
                  </button>
                ) : (
                  <div className="hidden sm:block w-10 shrink-0" />
                )}
              </div>

              {/* Lower Screen Indicator */}
              <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 text-center font-mono text-[11px] text-[#56423d]">
                <span className="font-bold tabular-nums text-[#92361e]">
                  SCREEN {String(safeIdx + 1).padStart(2, '0')} OF{' '}
                  {String(shots.length).padStart(2, '0')}
                </span>
                <span className="text-[#cfc8bd]" aria-hidden="true">
                  /
                </span>
                <span>{activeShot.caption}</span>
              </div>
            </section>
          ) : (
            <section className="border-b border-[#e6e2de] bg-[#f7f4ee] px-6 py-8 text-center text-xs text-[#56423d]">
              등록된 앱 스크린샷이 아직 없습니다.
            </section>
          )}

          {/* Lower 2-Column Editorial Notes & Metadata */}
          <section className="bg-[#fdfcf9] px-5 sm:px-8 py-7 lg:py-9">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              {/* Left Main Column (8 cols) */}
              <div className="lg:col-span-8 space-y-8">
                {/* 01. Genesis & Purpose */}
                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                    01. GENESIS & PURPOSE
                  </p>
                  <h3 className="text-xl font-bold text-[#1c1b19]">만든 배경 & 목적</h3>
                  <p className="text-[15px] font-medium leading-relaxed text-[#1c1b19]">
                    {project.summary}
                  </p>
                  <p className="text-sm leading-relaxed text-[#56423d]">{project.purpose}</p>
                </div>

                {/* 02. Architectural Highlights */}
                <div className="space-y-3 border-t border-[#e6e2de] pt-6">
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                    02. KEY HIGHLIGHTS
                  </p>
                  <h3 className="text-xl font-bold text-[#1c1b19]">주요 특징 및 구성</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                    {project.highlights.map((highlight, idx) => {
                      const badgeColor =
                        idx === 0
                          ? 'bg-[#ffdbd2] text-[#92361e]'
                          : idx === 1
                            ? 'bg-[#ffdf9c] text-[#735b20]'
                            : 'bg-[#cde9d8] text-[#41594c]';
                      return (
                        <div
                          key={idx}
                          className="flex flex-col justify-between gap-3 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] p-4"
                        >
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-xs font-mono text-xs font-bold tabular-nums ${badgeColor}`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </div>
                          <p className="text-xs leading-relaxed text-[#1c1b19]">{highlight}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Sidebar Column (4 cols) */}
              <aside className="lg:col-span-4 self-start rounded-sm border border-[#e6e2de] bg-[#f8f3ef] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#dfd9cb] pb-3 font-mono text-[11px] tracking-wider text-[#56423d]">
                  <span className="font-bold">PROJECT METADATA</span>
                  <span>{project.category}</span>
                </div>

                <dl className="space-y-4 text-xs">
                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      제작 빌더
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-2 font-semibold text-[#1c1b19]">
                      <img
                        src={
                          getBuilderShortTag(project.builder) === '주니어 빌더'
                            ? PORTFOLIO_BRAND.builders[1].avatarUrl
                            : PORTFOLIO_BRAND.builders[0].avatarUrl
                        }
                        alt=""
                        className="h-6 w-6 rounded-full object-cover shrink-0"
                      />
                      <span>{project.builder}</span>
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      제작 시작 / 최근 수정
                    </dt>
                    <dd className="mt-1 font-mono tabular-nums text-[#1c1b19]">
                      {project.startedAt || '확인 필요'} / {project.updatedAt || '확인 필요'}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      활용 도구
                    </dt>
                    <dd className="mt-1 font-mono text-[#1c1b19]">
                      {project.tools.length > 0 ? project.tools.join(' · ') : '확인 필요'}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      앱 태그
                    </dt>
                    <dd className="mt-1 font-mono text-[#56423d]">
                      <span
                        className={`font-bold ${
                          getBuilderShortTag(project.builder) === '주니어 빌더'
                            ? 'text-[#41594c]'
                            : 'text-[#92361e]'
                        }`}
                      >
                        #{getBuilderShortTag(project.builder)}
                      </span>
                      {project.tags.map((tag) => (
                        <span key={tag}> · #{tag}</span>
                      ))}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[10px] tracking-wider text-[#56423d]">
                      현재 상태 & 공개 링크
                    </dt>
                    <dd className="mt-1 space-y-1">
                      <p className="font-medium text-[#41594c]">{project.status}</p>
                      {safeLink ? (
                        <div className="space-y-1">
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[#92361e] hover:underline break-all"
                          >
                            <span>{safeLink}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                          </a>
                          {safePendingUrl && (
                            <p className="font-mono text-[11px] text-[#56423d] break-all">
                              단축 주소: {safePendingUrl}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="inline-flex items-center gap-1.5 text-[#735b20]">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span>{project.linkNote || '실사용 중이라 배포 주소는 비공개입니다'}</span>
                        </p>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between border-t border-[#dfd9cb] pt-3 font-mono text-[10px] text-[#56423d]">
                  <span>ARCHIVE INDEX</span>
                  <span>SPEC {project.number}</span>
                </div>
              </aside>
            </div>
          </section>
        </div>

        {/* Bottom Utility Footer (Sticky Mobile Thumb Zone) */}
        <div className="flex items-center justify-between gap-3 border-t border-[#dfd9cb] bg-[#f4f0e8] px-4 sm:px-8 py-3 pb-safe shrink-0">
          <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] text-[#56423d]">
            <span>FAMILY MAKER SPECIFICATION SHEET</span>
            <span className="text-[#c8bdb7]" aria-hidden="true">
              |
            </span>
            <span>ESC 또는 바깥 클릭으로 닫기</span>
          </div>

          <div className="flex w-full sm:w-auto items-center justify-end gap-2">
            {safeLink && (
              <a
                href={safeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#92361e] px-4 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap"
              >
                <span>앱 열기</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors shrink-0 ${
                safeLink
                  ? 'border border-[#dfd9cb] bg-[#ffffff] text-[#1c1b19] hover:bg-[#ece7e3]'
                  : 'flex-1 sm:flex-initial bg-[#92361e] text-[#fdf8f5] hover:bg-[#b24d33]'
              }`}
            >
              확인 완료
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
