import { useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import type { PortfolioProject, ProjectTheme } from '../data/projects';

interface CardVisualBannerProps {
  project: PortfolioProject;
  onOpenDetail: () => void;
}

export function CardVisualBanner({ project, onOpenDetail }: CardVisualBannerProps) {
  const shots = project.screenshots;
  const [shotIdx, setShotIdx] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safeIdx = shots.length > 0 ? Math.min(shotIdx, shots.length - 1) : 0;
  const activeShot = shots[safeIdx] ?? null;

  const themeStyles: Record<
    ProjectTheme,
    { bg: string; text: string; muted: string; border: string; frameBorder: string }
  > = {
    study: {
      bg: 'bg-[#f6f1e9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
      frameBorder: 'border-[#1c1b19]/85',
    },
    market: {
      bg: 'bg-[#edf2ee]',
      text: 'text-[#182722]',
      muted: 'text-[#41594c]',
      border: 'border-[#d4dfd7]',
      frameBorder: 'border-[#182722]/80',
    },
    zami: {
      bg: 'bg-[#171614]',
      text: 'text-[#fdf8f5]',
      muted: 'text-[#cfc6b6]',
      border: 'border-[#33302b]',
      frameBorder: 'border-[#c4924c]/75',
    },
    pdf: {
      bg: 'bg-[#eee9e2]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e2dcd2]',
      frameBorder: 'border-[#1c1b19]/80',
    },
    edu: {
      bg: 'bg-[#eef4ff]',
      text: 'text-[#152238]',
      muted: 'text-[#3f5885]',
      border: 'border-[#cfe0ff]',
      frameBorder: 'border-[#152238]/80',
    },
    family: {
      bg: 'bg-[#f2ede9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
      frameBorder: 'border-[#1c1b19]/80',
    },
  };

  const t = themeStyles[project.theme] ?? themeStyles.study;
  const isDarkStage = project.theme === 'zami';

  const handlePrev = () => {
    if (shots.length <= 1) return;
    setShotIdx((prev) => (prev - 1 + shots.length) % shots.length);
  };

  const handleNext = () => {
    if (shots.length <= 1) return;
    setShotIdx((prev) => (prev + 1) % shots.length);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchStartRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (shots.length <= 1 || !touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) {
      touchStartRef.current = null;
      return;
    }
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  if (!activeShot) {
    return (
      <button
        type="button"
        onClick={onOpenDetail}
        className={`flex h-full min-h-[210px] w-full flex-col justify-between border-b sm:border-b-0 sm:border-l p-5 text-left ${t.bg} ${t.border} ${t.text}`}
      >
        <div className={`flex items-center justify-between font-mono text-[10px] tracking-wider ${t.muted}`}>
          <span>SPEC {project.number}</span>
          <span>{project.category}</span>
        </div>
        <div className="my-auto">
          <p className="font-mono text-xs tracking-widest opacity-80">{project.visualLabel}</p>
          <p className={`mt-1 text-xs ${t.muted}`}>{project.visualCaption}</p>
        </div>
        <span className="text-[11px] font-semibold">상세 보기 →</span>
      </button>
    );
  }

  const isMobileShot = activeShot.layout === 'tall-mobile';
  const isDesktopWindow =
    !isMobileShot &&
    (activeShot.layout === 'tall-desktop' ||
      project.filterGroup === 'Windows 앱' ||
      project.theme === 'market' ||
      project.theme === 'zami' ||
      project.theme === 'family' ||
      project.theme === 'edu');

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`flex h-full min-h-[250px] sm:min-h-[275px] w-full flex-col justify-between border-b sm:border-b-0 sm:border-l px-4 pt-3.5 pb-3 ${t.bg} ${t.border} ${t.text}`}
    >
      {/* Top Unboxed Stage Counter & Zoom Cue */}
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider">
        <span className={`font-bold tabular-nums ${t.text}`}>
          {shots.length > 1
            ? `${String(safeIdx + 1).padStart(2, '0')} / ${String(shots.length).padStart(2, '0')}`
            : 'PREVIEW 01'}
        </span>
        <button
          type="button"
          onClick={onOpenDetail}
          className={`inline-flex items-center gap-1 font-sans text-[11px] font-medium transition-opacity opacity-80 hover:opacity-100 ${t.text}`}
          aria-label={`${project.name} 크게 보기`}
        >
          <span>확대</span>
          <Maximize2 className="h-3 w-3" />
        </button>
      </div>

      {/* Single Straight Centered Screen Frame (No Tilt, No Overlap) */}
      <div className="my-auto flex items-center justify-center py-2.5">
        <button
          type="button"
          onClick={onOpenDetail}
          className="group relative flex items-center justify-center focus:outline-none"
          aria-label={`${project.name} — ${activeShot.label || '대표 화면'} 상세 보기`}
        >
          {isMobileShot ? (
            <div
              className={`relative h-[196px] sm:h-[214px] w-[114px] sm:w-[126px] overflow-hidden rounded-[18px] border-[3px] shadow-[0_10px_24px_rgba(23,22,20,0.16)] transition-transform duration-200 group-hover:-translate-y-0.5 ${
                project.id === 'flash-edge'
                  ? 'border-[#38bdf8]/80 bg-[#090d14]'
                  : isDarkStage
                    ? 'border-[#c4924c] bg-[#121110]'
                    : `${t.frameBorder} bg-white`
              }`}
            >
              <img
                src={activeShot.dataUrl}
                alt={activeShot.caption || activeShot.label || `${project.name} 화면`}
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover object-top"
              />
            </div>
          ) : isDesktopWindow ? (
            <div
              className={`relative flex h-[164px] sm:h-[178px] w-[238px] sm:w-[210px] lg:w-[222px] flex-col overflow-hidden rounded-lg border-2 shadow-[0_10px_24px_rgba(23,22,20,0.14)] transition-transform duration-200 group-hover:-translate-y-0.5 ${
                isDarkStage ? 'border-[#c4924c] bg-[#161513]' : `${t.frameBorder} bg-white`
              }`}
            >
              <div
                className={`flex h-4 shrink-0 items-center gap-1 border-b px-2.5 ${
                  isDarkStage ? 'border-[#38342e] bg-[#2a2621]' : 'border-[#e5e2d9] bg-[#f4f1e9]'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#e06c53]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#e3b341]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#3fb950]" />
              </div>
              <img
                src={activeShot.dataUrl}
                alt={activeShot.caption || activeShot.label || `${project.name} 화면`}
                loading="lazy"
                decoding="async"
                className={`min-h-0 w-full flex-1 ${
                  project.filterGroup === 'Windows 앱'
                    ? 'object-contain bg-white'
                    : 'object-cover object-top'
                }`}
              />
            </div>
          ) : (
            <div
              className={`relative h-[170px] sm:h-[186px] w-[220px] overflow-hidden rounded-lg border-2 bg-white shadow-[0_10px_24px_rgba(23,22,20,0.14)] transition-transform duration-200 group-hover:-translate-y-0.5 ${t.frameBorder}`}
            >
              <img
                src={activeShot.dataUrl}
                alt={activeShot.caption || activeShot.label || `${project.name} 화면`}
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover object-top"
              />
            </div>
          )}
        </button>
      </div>

      {/* Inline Card Carousel Controls (Option #1) */}
      {shots.length > 1 ? (
        <div className="flex items-center justify-between gap-1.5 pt-1">
          <button
            type="button"
            onClick={handlePrev}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isDarkStage
                ? 'border-[#3f3a34] bg-[#24211e] text-[#fdf8f5] hover:bg-[#35302b]'
                : 'border-[#dbd4ca] bg-[#ffffff]/85 text-[#1c1b19] hover:bg-[#ffffff]'
            }`}
            aria-label={`${project.name} 이전 화면`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenDetail}
            className={`min-w-0 flex-1 truncate text-center font-mono text-[10.5px] font-medium transition-opacity opacity-90 hover:opacity-100 ${t.muted}`}
          >
            {activeShot.label || `화면 ${safeIdx + 1}`}
          </button>

          <button
            type="button"
            onClick={handleNext}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isDarkStage
                ? 'border-[#3f3a34] bg-[#24211e] text-[#fdf8f5] hover:bg-[#35302b]'
                : 'border-[#dbd4ca] bg-[#ffffff]/85 text-[#1c1b19] hover:bg-[#ffffff]'
            }`}
            aria-label={`${project.name} 다음 화면`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className={`truncate text-center font-mono text-[10.5px] ${t.muted}`}>
          {activeShot.label || project.visualCaption}
        </div>
      )}
    </div>
  );
}
