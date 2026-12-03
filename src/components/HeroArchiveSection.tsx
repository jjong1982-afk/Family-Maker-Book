import { ArrowDown, Check, ChevronRight, Share2 } from 'lucide-react';
import { PORTFOLIO_BRAND, PortfolioProject } from '../data/projects';
import { FilterOption } from '../utils/showcaseFilters';
import { AppMiniLogo } from './AppMiniLogo';

interface HeroArchiveSectionProps {
  selectedFilter: FilterOption;
  filteredProjects: PortfolioProject[];
  totalCount: number;
  filterCounts: Record<FilterOption, number>;
  copiedShare: boolean;
  onSelectFilter: (filter: FilterOption) => void;
  onOpenDetail: (project: PortfolioProject) => void;
  onShareSite: () => void;
}

export function HeroArchiveSection({
  selectedFilter,
  filteredProjects,
  totalCount,
  filterCounts,
  copiedShare,
  onSelectFilter,
  onOpenDetail,
  onShareSite,
}: HeroArchiveSectionProps) {
  return (
    <section className="w-full border-b border-[#e6e2de] bg-[#fdfcf9]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-12 py-6 sm:py-11 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-9 lg:gap-12 items-center">
          {/* Left Editorial Narrative (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4 sm:gap-6">
            <div className="space-y-2.5 sm:space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center -space-x-2 shrink-0">
                  <img
                    src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                    alt="수석 빌더 캐릭터"
                    className="h-7 w-7 rounded-full object-cover ring-2 ring-[#fdfcf9]"
                  />
                  <img
                    src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                    alt="주니어 빌더 캐릭터"
                    className="h-7 w-7 rounded-full object-cover ring-2 ring-[#fdfcf9]"
                  />
                </div>
                <p className="font-mono text-[10px] sm:text-[11px] font-medium tracking-widest text-[#92361e]">
                  FAMILY MAKER BOOK · 2026
                </p>
              </div>

              <h1 className="text-[28px] sm:text-4xl lg:text-[50px] font-bold tracking-tight text-[#1c1b19] leading-[1.18] text-balance">
                불편함을 발견하면,
                <br />
                <span className="font-serif italic font-normal text-[#92361e]">
                  직접 도구로 만듭니다.
                </span>
              </h1>

              <p className="max-w-xl text-[13.5px] sm:text-base leading-relaxed text-[#56423d]">
                주니어 빌더와 수석 빌더가 일상과 학습에서 출발해 직접 만들고 다듬은 웹
                앱·게임·도구들을 모아둔 가족 아카이브입니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <a
                href="#projects"
                onClick={() => onSelectFilter('주니어 빌더')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#92361e] px-4 sm:px-5 py-2.5 text-[13px] sm:text-sm font-semibold text-[#fdf8f5] shadow-xs hover:bg-[#b24d33] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>주니어 빌더 작품 보기</span>
                <ArrowDown className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onShareSite}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#dfd9cb] bg-[#ffffff] px-3.5 sm:px-4 py-2.5 text-[13px] sm:text-sm font-medium text-[#1c1b19] hover:border-[#92361e] hover:text-[#92361e] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-4 w-4 text-[#41594c]" />
                    <span className="text-[#41594c]">링크 복사됨!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-[#92361e]" />
                    <span>친구에게 링크 자랑하기</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Clean Showcase Index Card with Bespoke Mini App Logos (5 cols) */}
          <div className="lg:col-span-5">
            <div className="flex w-full flex-col justify-between rounded-2xl border border-[#e6e2de] bg-[#ffffff] p-4 sm:p-5 shadow-[0_2px_14px_rgba(28,27,25,0.04)]">
              <div>
                <div className="flex items-center justify-between border-b border-[#efeae4] pb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    {selectedFilter === '주니어 빌더' ? (
                      <img
                        src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                        alt="주니어 빌더"
                        className="h-6 w-6 rounded-full object-cover shrink-0"
                      />
                    ) : selectedFilter === '수석 빌더' ? (
                      <img
                        src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                        alt="수석 빌더"
                        className="h-6 w-6 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="flex items-center -space-x-1.5 shrink-0">
                        <img
                          src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                          alt="수석 빌더"
                          className="h-5 w-5 rounded-full object-cover ring-1 ring-white"
                        />
                        <img
                          src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                          alt="주니어 빌더"
                          className="h-5 w-5 rounded-full object-cover ring-1 ring-white"
                        />
                      </div>
                    )}
                    <span className="truncate text-[13px] font-bold text-[#1c1b19]">
                      {selectedFilter === '주니어 빌더'
                        ? '주니어 빌더 작품 목록'
                        : `${selectedFilter} 작품 목록`}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold tabular-nums text-[#92361e] shrink-0">
                    {filteredProjects.length} / {totalCount}
                  </span>
                </div>

                <ul
                  className={`mt-1 divide-y divide-[#f2ede7] ${
                    filteredProjects.length > 10 ? 'max-h-[560px] overflow-y-auto pr-0.5' : ''
                  }`}
                >
                  {filteredProjects.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(p)}
                        className="group flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-left transition-colors hover:text-[#92361e]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <AppMiniLogo project={p} size="sm" />
                          <div className="min-w-0">
                            <span className="block truncate text-[13.5px] font-semibold text-[#1c1b19] group-hover:text-[#92361e]">
                              {p.name}
                            </span>
                            <span className="block truncate font-mono text-[10.5px] tabular-nums text-[#8a726c]">
                              <span
                                className={`font-bold ${
                                  p.number.startsWith('J-') ? 'text-[#41594c]' : 'text-[#92361e]'
                                }`}
                              >
                                {p.number}
                              </span>{' '}
                              · {p.startedAt || '2026'} · {p.type}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#b7a9a2] transition-transform group-hover:translate-x-0.5 group-hover:text-[#92361e]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-[#efeae4] pt-2.5 text-[11px] text-[#56423d]">
                <span>
                  {selectedFilter === '주니어 빌더'
                    ? '직접 만들고 바로 쓰는 웹 앱 · 게임 (최신순)'
                    : '최근 개발 순 정렬'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSelectFilter(selectedFilter === '주니어 빌더' ? '수석 빌더' : '주니어 빌더')
                  }
                  className="min-h-[36px] font-semibold text-[#41594c] hover:text-[#92361e] underline underline-offset-4"
                >
                  {selectedFilter === '주니어 빌더'
                    ? `수석 빌더 (${filterCounts['수석 빌더']}) →`
                    : `주니어 빌더 (${filterCounts['주니어 빌더']}) →`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
