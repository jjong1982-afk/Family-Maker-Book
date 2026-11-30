import { X } from 'lucide-react';
import type { ProjectScreenshot } from '../data/projects';

interface ScreenshotLightboxModalProps {
  shot: ProjectScreenshot;
  onClose: () => void;
}

export function ScreenshotLightboxModal({
  shot,
  onClose,
}: ScreenshotLightboxModalProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#171614]/88 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-lg border border-[#4a453e] bg-[#171614] shadow-2xl ${
          shot.layout === 'tall-desktop' ? 'max-w-4xl' : 'max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#33302b] px-4 py-3 text-xs text-[#e2ddd1]">
          <span className="truncate pr-4">
            {shot.caption || shot.label || '앱 스크린샷 확대 보기'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#2a2723] text-[#f4f1e9] hover:bg-[#3a3630] transition-colors"
            aria-label="큰 화면 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto bg-[#0f0e0d] p-4 flex justify-center items-start">
          <img
            src={shot.dataUrl}
            alt={shot.caption || '앱 스크린샷 확대 보기'}
            className={
              shot.layout === 'tall-mobile'
                ? 'h-auto w-full max-w-[440px] rounded-md'
                : shot.layout === 'tall-desktop'
                  ? 'h-auto w-full max-w-3xl rounded-md'
                  : 'max-h-[78vh] w-auto object-contain rounded-md'
            }
          />
        </div>
      </div>
    </div>
  );
}
