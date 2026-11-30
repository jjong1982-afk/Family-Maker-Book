import type { PortfolioProject, ProjectTheme } from '../data/projects';

interface CardVisualBannerProps {
  project: PortfolioProject;
  onOpenDetail: () => void;
}

export function CardVisualBanner({ project, onOpenDetail }: CardVisualBannerProps) {
  const shots = project.screenshots;

  const themeStyles: Record<
    ProjectTheme,
    { bg: string; text: string; muted: string; border: string }
  > = {
    study: {
      bg: 'bg-[#f6f1e9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
    },
    market: {
      bg: 'bg-[#edf2ee]',
      text: 'text-[#182722]',
      muted: 'text-[#41594c]',
      border: 'border-[#d4dfd7]',
    },
    zami: {
      bg: 'bg-[#171614]',
      text: 'text-[#fdf8f5]',
      muted: 'text-[#cfc6b6]',
      border: 'border-[#33302b]',
    },
    pdf: {
      bg: 'bg-[#eee9e2]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e2dcd2]',
    },
    edu: {
      bg: 'bg-[#eef4ff]',
      text: 'text-[#152238]',
      muted: 'text-[#3f5885]',
      border: 'border-[#cfe0ff]',
    },
    family: {
      bg: 'bg-[#f2ede9]',
      text: 'text-[#1c1b19]',
      muted: 'text-[#56423d]',
      border: 'border-[#e6e2de]',
    },
  };

  const t = themeStyles[project.theme] ?? themeStyles.study;

  if (shots.length > 0) {
    const centerShot = shots[0];
    const leftShot = shots[1];
    const rightShot = shots[4] || shots[2];
    const isDesktopShowcase =
      !shots.some((s) => s.layout === 'tall-mobile') &&
      (project.theme === 'market' ||
        project.theme === 'zami' ||
        project.theme === 'pdf' ||
        project.theme === 'family' ||
        project.filterGroup === 'Windows 앱' ||
        shots.some((s) => s.layout === 'tall-desktop'));

    return (
      <button
        type="button"
        onClick={onOpenDetail}
        className={`group relative flex h-52 sm:h-60 w-full flex-col justify-between overflow-hidden border-b px-4 sm:px-5 pt-3.5 pb-0 text-left ${t.bg} ${t.border} ${t.text}`}
      >
        {/* Unboxed Top Specimen Counter */}
        <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider">
          <span className={`font-bold ${t.text}`}>화면 {shots.length}장</span>
          <span className={`opacity-75 ${t.muted}`}>{project.type}</span>
        </div>

        {shots.length === 1 && project.filterGroup === 'Windows 앱' ? (
          /* Single-Window Split Showcase (Windows Native Utility) */
          <div className="relative mx-auto my-auto flex h-44 w-full items-center justify-between gap-4 px-1">
            <div className="hidden sm:flex w-36 shrink-0 flex-col gap-2">
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff]/90 px-2.5 py-2">
                <span className="block font-mono text-[9px] tracking-wider text-[#56423d]">
                  PLATFORM
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#1c1b19]">
                  Windows 데스크톱
                </span>
              </div>
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff]/90 px-2.5 py-2">
                <span className="block font-mono text-[9px] tracking-wider text-[#56423d]">
                  WORKFLOW
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#92361e]">
                  우클릭 즉시 변환
                </span>
              </div>
              <div className="rounded-sm border border-[#dfd9cb] bg-[#ffffff]/90 px-2.5 py-2">
                <span className="block font-mono text-[9px] tracking-wider text-[#56423d]">
                  OUTPUT
                </span>
                <span className="mt-0.5 block text-xs font-bold text-[#41594c]">
                  같은 폴더 자동 저장
                </span>
              </div>
            </div>

            <div className="flex-1 sm:hidden min-w-0 space-y-1.5">
              <p className="font-mono text-[10px] tracking-widest opacity-80">
                {project.visualLabel}
              </p>
              <p className={`text-xs font-semibold leading-snug ${t.text}`}>
                {project.visualCaption}
              </p>
            </div>

            <div className="relative z-10 mx-auto sm:mx-0 sm:ml-auto h-44 shrink-0 overflow-hidden rounded-md border-2 border-[#1c1b19]/80 bg-white shadow-lg transition-transform duration-200 group-hover:-translate-y-1">
              <img
                src={centerShot.dataUrl}
                alt={centerShot.label || `${project.name} 대표 화면`}
                className="block h-full w-auto max-w-[215px] object-contain"
              />
            </div>
          </div>
        ) : isDesktopShowcase ? (
          /* Desktop / Web Window Layered Showcase */
          <div className="relative mx-auto my-auto flex h-44 w-full max-w-[410px] items-end justify-center pt-2">
            {leftShot && (
              <div
                className={`-mr-8 mb-1.5 h-32 w-28 sm:w-32 -rotate-6 overflow-hidden rounded-t-md border-2 shadow-md transition-transform duration-200 group-hover:-translate-x-2 group-hover:-rotate-8 ${
                  project.theme === 'zami'
                    ? 'border-[#c4924c]/70 bg-[#161513]'
                    : 'border-[#182722]/75 bg-white'
                }`}
              >
                <img
                  src={leftShot.dataUrl}
                  alt={leftShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}

            <div
              className={`relative z-10 flex h-40 w-56 sm:w-64 flex-col overflow-hidden rounded-t-lg border-2 shadow-xl transition-transform duration-200 group-hover:-translate-y-1 ${
                project.theme === 'zami'
                  ? 'border-[#c4924c] bg-[#161513]'
                  : 'border-[#182722] bg-white'
              }`}
            >
              <div
                className={`flex h-4 shrink-0 items-center gap-1 border-b px-2.5 ${
                  project.theme === 'zami'
                    ? 'border-[#38342e] bg-[#2a2621]'
                    : 'border-[#e2e7e4] bg-[#f4f6f5]'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#e06c53]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#e3b341]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#3fb950]" />
              </div>
              <img
                src={centerShot.dataUrl}
                alt={centerShot.label || `${project.name} 대표 화면`}
                className="min-h-0 w-full flex-1 object-cover object-top"
              />
            </div>

            {rightShot && (
              <div
                className={`-ml-8 mb-1.5 h-32 w-28 sm:w-32 rotate-6 overflow-hidden rounded-t-md border-2 shadow-md transition-transform duration-200 group-hover:translate-x-2 group-hover:rotate-8 ${
                  project.theme === 'zami'
                    ? 'border-[#c4924c]/70 bg-[#161513]'
                    : 'border-[#182722]/75 bg-white'
                }`}
              >
                <img
                  src={rightShot.dataUrl}
                  alt={rightShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}
          </div>
        ) : (
          /* Mobile Phone Frame Collage Stage */
          <div className="relative mx-auto my-auto flex h-44 w-full max-w-[380px] items-end justify-center pt-2">
            {leftShot && (
              <div className="-mr-5 mb-1 h-36 w-24 sm:w-28 -rotate-6 overflow-hidden rounded-t-xl border-2 border-[#1c1b19]/85 bg-white shadow-md transition-transform duration-200 group-hover:-translate-x-1.5 group-hover:-rotate-8">
                <img
                  src={leftShot.dataUrl}
                  alt={leftShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}

            <div className="relative z-10 h-44 w-32 sm:w-36 overflow-hidden rounded-t-xl border-[3px] border-[#1c1b19] bg-white shadow-xl transition-transform duration-200 group-hover:-translate-y-1">
              <img
                src={centerShot.dataUrl}
                alt={centerShot.label || `${project.name} 대표 화면`}
                className="h-full w-full object-cover object-top"
              />
            </div>

            {rightShot && (
              <div className="-ml-5 mb-1 h-36 w-24 sm:w-28 rotate-6 overflow-hidden rounded-t-xl border-2 border-[#1c1b19]/85 bg-white shadow-md transition-transform duration-200 group-hover:translate-x-1.5 group-hover:rotate-8">
                <img
                  src={rightShot.dataUrl}
                  alt={rightShot.label || `${project.name} 화면`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}
          </div>
        )}

        {/* Minimal Bottom Hover Hint */}
        <div className={`relative z-10 flex items-center justify-end py-2 text-[11px] ${t.muted}`}>
          <span
            className={`font-medium opacity-80 transition-all group-hover:opacity-100 ${
              project.theme === 'zami'
                ? 'text-[#fedc94]'
                : 'text-[#1c1b19] group-hover:text-[#92361e]'
            }`}
          >
            미리보기 →
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenDetail}
      className={`relative flex h-56 w-full flex-col justify-between overflow-hidden border-b p-5 text-left ${t.bg} ${t.border} ${t.text}`}
    >
      <div className={`flex items-center justify-between font-mono text-[11px] tracking-wider ${t.muted}`}>
        <span>SPEC {project.number}</span>
        <span>{project.category}</span>
      </div>
      <div className="my-auto">
        <p className="font-mono text-xs tracking-widest opacity-80">{project.visualLabel}</p>
        <p className={`mt-1 text-xs ${t.muted}`}>{project.visualCaption}</p>
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className={`font-mono ${t.muted}`}>{project.type}</span>
        <span className="font-semibold">상세 보기 →</span>
      </div>
    </button>
  );
}
