import { useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProjectScreenshot } from '../data/projects';

interface ScreenshotLightboxModalProps {
  shots: ProjectScreenshot[];
  initialIndex: number;
  projectTitle?: string;
  onClose: () => void;
}

export function ScreenshotLightboxModal({
  shots,
  initialIndex,
  projectTitle,
  onClose,
}: ScreenshotLightboxModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safeIndex = shots.length > 0 ? Math.min(Math.max(index, 0), shots.length - 1) : 0;
  const shot = shots[safeIndex];

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, shots]);

  useEffect(() => {
    if (shots.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIndex((prev) => (prev + 1) % shots.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((prev) => (prev - 1 + shots.length) % shots.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shots.length]);

  if (!shot) return null;

  const goPrev = () => setIndex((safeIndex - 1 + shots.length) % shots.length);
  const goNext = () => setIndex((safeIndex + 1) % shots.length);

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
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#171614]/88 p-2 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-xl border border-[#4a453e] bg-[#171614] shadow-2xl ${
          shot.layout === 'tall-desktop' ? 'max-w-4xl' : 'max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#33302b] px-4 py-3 text-xs text-[#e2ddd1]">
          <div className="flex items-center gap-2 min-w-0">
            {shots.length > 1 && (
              <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-[#f0a58d]">
                {String(safeIndex + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
              </span>
            )}
            <span className="truncate">
              {shot.caption || shot.label || projectTitle || '앱 스크린샷 확대 보기'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2a2723] text-[#f4f1e9] hover:bg-[#3a3630] transition-colors"
            aria-label="큰 화면 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative flex-1 overflow-y-auto bg-[#0f0e0d] p-3 sm:p-5 flex justify-center items-start">
          <img
            src={shot.dataUrl}
            alt={shot.caption || '앱 스크린샷 확대 보기'}
            decoding="async"
            className={
              shot.layout === 'tall-mobile'
                ? 'h-auto w-full max-w-[440px] rounded-md'
                : shot.layout === 'tall-desktop'
                  ? 'h-auto w-full max-w-3xl rounded-md'
                  : 'max-h-[76dvh] w-auto object-contain rounded-md'
            }
          />
        </div>

        {shots.length > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-[#33302b] bg-[#171614] px-4 py-2.5">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#3a3630] bg-[#24211d] px-3.5 py-1.5 text-xs font-semibold text-[#f4f1e9] hover:bg-[#332f2a] transition-colors whitespace-nowrap"
              aria-label="이전 스크린샷"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>이전</span>
            </button>

            <span className="hidden sm:inline font-mono text-[11px] text-[#9b9488] truncate">
              {shot.label || `화면 ${safeIndex + 1}`}
            </span>

            <button
              type="button"
              onClick={goNext}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#3a3630] bg-[#24211d] px-3.5 py-1.5 text-xs font-semibold text-[#f4f1e9] hover:bg-[#332f2a] transition-colors whitespace-nowrap"
              aria-label="다음 스크린샷"
            >
              <span>다음</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
