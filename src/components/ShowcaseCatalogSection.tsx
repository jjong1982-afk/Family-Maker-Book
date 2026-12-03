import { ArrowRight, ArrowUpRight, Lock, Search, X } from 'lucide-react';
import { getSafeExternalUrl, PORTFOLIO_BRAND, PortfolioProject } from '../data/projects';
import { FILTER_OPTIONS, FilterOption, getBuilderShortTag } from '../utils/showcaseFilters';
import { AppMiniLogo } from './AppMiniLogo';
import { CardVisualBanner } from './CardVisualBanner';

interface ShowcaseCatalogSectionProps {
  selectedFilter: FilterOption;
  searchQuery: string;
  hasOtherTabMatches: boolean;
  filteredProjects: PortfolioProject[];
  filterCounts: Record<FilterOption, number>;
  onSelectFilter: (filter: FilterOption) => void;
  onSearchChange: (value: string) => void;
  onOpenDetail: (project: PortfolioProject) => void;
}

export function ShowcaseCatalogSection({
  selectedFilter,
  searchQuery,
  hasOtherTabMatches,
  filteredProjects,
  filterCounts,
  onSelectFilter,
  onSearchChange,
  onOpenDetail,
}: ShowcaseCatalogSectionProps) {
  return (
    <section id="projects" className="w-full scroll-mt-16 md:scroll-mt-20 bg-[#fdf8f5]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 lg:px-12 py-8 sm:py-14 space-y-6 sm:space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#e6e2de] pb-5">
          <div>
            <div className="flex items-center gap-3">
              {selectedFilter === '주니어 빌더' ? (
                <img
                  src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                  alt="주니어 빌더"
                  className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover shadow-xs shrink-0"
                />
              ) : selectedFilter === '수석 빌더' ? (
                <img
                  src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                  alt="수석 빌더"
                  className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover shadow-xs shrink-0"
                />
              ) : (
                <div className="flex items-center -space-x-2 shrink-0">
                  <img
                    src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                    alt="수석 빌더"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover ring-2 ring-[#fdf8f5]"
                  />
                  <img
                    src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                    alt="주니어 빌더"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover ring-2 ring-[#fdf8f5]"
                  />
                </div>
              )}
              <div>
                <p className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-[#92361e]">
                  {selectedFilter === '주니어 빌더'
                    ? 'JUNIOR BUILDER SHOWCASE'
                    : 'ARTIFACTS CATALOG'}
                </p>
                <h2 className="mt-0.5 text-2xl sm:text-[34px] font-bold tracking-tight text-[#1c1b19]">
                  {selectedFilter === '주니어 빌더' ? '내가 만든 것들' : '만든 것들'}
                  <span className="text-[#92361e]">.</span>
                </h2>
              </div>
            </div>
            <p className="mt-2 text-[13px] sm:text-sm text-[#56423d]">
              {selectedFilter === '주니어 빌더'
                ? '주니어 빌더가 직접 만든 앱과 게임을 최신순으로 모았습니다. 탭을 넘겨 수석 빌더 작품도 확인해 보세요.'
                : '최근 개발한 작품 순으로 실제 사용 중인 앱과 다듬고 있는 프로젝트를 소개합니다.'}
            </p>
          </div>

          {/* Mobile Horizontal Scrollable Segmented Tabs + Keyword Search */}
          <div className="flex flex-col gap-3 lg:items-end min-w-0">
            <div className="no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto max-w-full">
              <div className="inline-flex w-max items-center gap-1 rounded-xl border border-[#e6e2de] bg-[#f3ede6] p-1">
                {FILTER_OPTIONS.map((group) => {
                  const isActive = selectedFilter === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => onSelectFilter(group)}
                      className={`min-h-[38px] rounded-lg px-3 py-1.5 font-mono text-xs tabular-nums whitespace-nowrap shrink-0 transition-all ${
                        isActive
                          ? 'bg-[#ffffff] font-bold text-[#92361e] shadow-xs'
                          : 'text-[#56423d] hover:text-[#1c1b19]'
                      }`}
                    >
                      {group} ({filterCounts[group]})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative w-full sm:w-80 lg:w-84">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a726c]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="앱 이름, 게임, 도구, 번호(J-06) 검색..."
                aria-label="작품 키워드 검색"
                className="min-h-[42px] w-full rounded-xl border border-[#dfd9cb] bg-[#ffffff] pl-10 pr-9 py-2 text-xs text-[#1c1b19] placeholder:text-[#8a726c] focus:border-[#92361e] focus:outline-none transition-colors"
              />
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#8a726c] hover:bg-[#f2ede9] hover:text-[#1c1b19] transition-colors"
                  aria-label="검색어 지우기"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d6c9c2] bg-[#ffffff] p-8 sm:p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#1c1b19]">
              {searchQuery.trim()
                ? `'${selectedFilter}'에서 '${searchQuery.trim()}' 검색 결과가 없습니다.`
                : `'${selectedFilter}' 분류로 등록된 프로젝트가 아직 없습니다.`}
            </p>
            <p className="text-xs text-[#56423d]">
              {searchQuery.trim() && hasOtherTabMatches && selectedFilter !== '전체'
                ? '다른 빌더 탭에 일치하는 작품이 있습니다. 전체 탭에서 확인해 보세요.'
                : '다른 검색어를 입력하거나 전체 목록으로 돌아가 보세요.'}
            </p>
            {searchQuery.trim() && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {hasOtherTabMatches && selectedFilter !== '전체' && (
                  <button
                    type="button"
                    onClick={() => onSelectFilter('전체')}
                    className="min-h-[40px] rounded-xl bg-[#92361e] px-4 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] transition-colors whitespace-nowrap"
                  >
                    전체 탭에서 찾기
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="min-h-[40px] rounded-xl border border-[#dfd9cb] bg-[#f8f3ef] px-4 py-2 text-xs font-semibold text-[#1c1b19] hover:bg-[#ece7e3] transition-colors whitespace-nowrap"
                >
                  검색어 지우기
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 lg:gap-7">
            {filteredProjects.map((project) => {
              const safeLink = getSafeExternalUrl(project.link);
              const hasConfirmedLink = Boolean(safeLink);
              const builderShortTag = getBuilderShortTag(project.builder);
              const isJuniorMade = builderShortTag === '주니어 빌더';

              return (
                <article
                  key={project.id}
                  className="grid grid-cols-1 sm:grid-cols-12 overflow-hidden rounded-2xl border border-[#e6e2de] bg-[#ffffff] shadow-[0_2px_12px_rgba(28,27,25,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d5cbc3] hover:shadow-[0_10px_28px_rgba(28,27,25,0.07)]"
                >
                  {/* Left Editorial Info Column (Desktop/Tablet) */}
                  <div className="order-2 sm:order-1 sm:col-span-7 flex flex-col justify-between gap-4 p-4 sm:p-5 lg:p-6 min-w-0">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(project)}
                          className="shrink-0 pt-0.5 focus:outline-none"
                          aria-label={`${project.name} 상세 보기`}
                        >
                          <AppMiniLogo project={project} size="md" />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] tabular-nums">
                            <span className="text-[#8a726c]">
                              <span
                                className={`font-bold ${
                                  project.number.startsWith('J-')
                                    ? 'text-[#41594c]'
                                    : 'text-[#92361e]'
                                }`}
                              >
                                {project.number}
                              </span>{' '}
                              · {project.startedAt || '2026'}
                            </span>
                            <span className="text-[#d4cac2]" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                isJuniorMade ? 'text-[#41594c]' : 'text-[#92361e]'
                              }`}
                            >
                              <img
                                src={
                                  isJuniorMade
                                    ? PORTFOLIO_BRAND.builders[1].avatarUrl
                                    : PORTFOLIO_BRAND.builders[0].avatarUrl
                                }
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="h-4 w-4 rounded-full object-cover shrink-0"
                              />
                              <span>{builderShortTag}</span>
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenDetail(project)}
                            className="mt-0.5 block w-full text-left group"
                          >
                            <h3 className="text-[17px] sm:text-[19px] font-bold tracking-tight text-[#1c1b19] group-hover:text-[#92361e] transition-colors leading-snug">
                              {project.name}
                            </h3>
                          </button>
                        </div>
                      </div>

                      <p className="text-[13.5px] leading-relaxed text-[#56423d] line-clamp-3">
                        {project.summary}
                      </p>

                      {project.tools.length > 0 && (
                        <p className="font-mono text-[11px] text-[#8a726c] truncate">
                          {project.tools.slice(0, 4).join(' · ')}
                        </p>
                      )}
                    </div>

                    {/* Clean Touch-Ready Card Footer */}
                    <div className="flex items-center justify-between gap-2.5 border-t border-[#f0ebe5] pt-3">
                      {hasConfirmedLink ? (
                        <a
                          href={safeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#92361e] px-3.5 py-2 text-xs font-semibold text-[#fdf8f5] hover:bg-[#b24d33] active:scale-[0.98] transition-all whitespace-nowrap"
                        >
                          <span>앱 열기</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] text-[#735b20] min-w-0">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span className="leading-tight truncate">
                            {project.linkNote || '실사용 중이라 배포 주소는 비공개입니다'}
                          </span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenDetail(project)}
                        className="inline-flex min-h-[40px] items-center gap-1 px-1.5 text-xs font-semibold text-[#56423d] hover:text-[#92361e] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>자세히 보기</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right Single-Shot Interactive Stage (Top on Mobile) */}
                  <div className="order-1 sm:order-2 sm:col-span-5">
                    <CardVisualBanner
                      project={project}
                      onOpenDetail={() => onOpenDetail(project)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
