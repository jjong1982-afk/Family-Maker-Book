import { BookOpen, Compass, Wrench } from 'lucide-react';
import { PORTFOLIO_BRAND, PortfolioProject } from '../data/projects';
import { matchesFilter } from '../utils/showcaseFilters';

interface BuildersEthosSectionProps {
  projects: PortfolioProject[];
}

export function BuildersEthosSection({ projects }: BuildersEthosSectionProps) {
  return (
    <>
      {/* SECTION 3: THE BUILDERS (#builders) */}
      <section
        id="builders"
        className="w-full scroll-mt-20 border-t border-b border-[#e6e2de] bg-[#f8f3ef]"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-14 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Manifesto (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
                SECTION 03 / ROLES
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#1c1b19] leading-snug">
                빌더 소개
                <span className="block font-serif text-lg font-normal italic text-[#56423d] mt-1">
                  The Builders
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-[#56423d]">
                필요를 먼저 발견하고 직접 만들어 보는 수석 빌더와, 곁에서 함께 사용하고
                아이디어를 보태는 주니어 빌더의 공동 작업 기록입니다.
              </p>

              <div className="rounded-xl border border-[#e6e2de] bg-[#f2ede9] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="block font-mono text-[10px] tracking-wider text-[#56423d]">
                      TEAM COMPOSITION
                    </span>
                    <p className="mt-1 text-base font-bold text-[#1c1b19]">
                      Lead & Junior Builders
                    </p>
                  </div>
                  <div className="flex items-center -space-x-2 shrink-0">
                    <img
                      src={PORTFOLIO_BRAND.builders[0].avatarUrl}
                      alt="수석 빌더"
                      loading="lazy"
                      decoding="async"
                      className="h-9 w-9 rounded-full object-cover ring-2 ring-[#f2ede9]"
                    />
                    <img
                      src={PORTFOLIO_BRAND.builders[1].avatarUrl}
                      alt="주니어 빌더"
                      loading="lazy"
                      decoding="async"
                      className="h-9 w-9 rounded-full object-cover ring-2 ring-[#f2ede9]"
                    />
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#56423d]">
                  기획, 화면 구성, 구현, 일상 사용 검증을 가족 생활 속에서 직접 이어갑니다.
                </p>
              </div>
            </div>

            {/* Right 2-Column Dossier Cards (8 cols) */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {PORTFOLIO_BRAND.builders.map((b, idx) => {
                const isLead = idx === 0;
                const leadApps = projects.filter(
                  (p) =>
                    p.builder.startsWith('수석 빌더') ||
                    p.builder === '함께 제작 (Lead & Junior)'
                );
                const juniorApps = projects.filter((p) => matchesFilter(p, '주니어 빌더'));
                const relatedTitles = isLead
                  ? [
                      ...leadApps.map((p) => p.name.split(' (')[0]),
                      `(${leadApps.length}개 앱 제작)`,
                    ]
                  : [
                      ...juniorApps.map((p) => p.name.split(' (')[0]),
                      `(${juniorApps.length}개 단독 제작)`,
                    ];

                return (
                  <div
                    key={b.roleEn}
                    className="flex flex-col justify-between rounded-2xl border border-[#e6e2de] bg-[#ffffff] p-5 sm:p-6 shadow-[0_2px_10px_rgba(28,27,25,0.04)]"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-[#e6e2de] pb-2.5 font-mono text-[11px]">
                        <span
                          className={`font-bold ${isLead ? 'text-[#92361e]' : 'text-[#41594c]'}`}
                        >
                          SPEC NO. B-0{idx + 1}
                        </span>
                        <span className="text-[#56423d]">
                          {isLead ? 'BUILD & ARCHITECTURE' : `${juniorApps.length} LIVE APPS`}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-4">
                        <img
                          src={b.avatarUrl}
                          alt={`${b.roleKo} 캐릭터 프로필`}
                          loading="lazy"
                          decoding="async"
                          className="h-16 w-16 shrink-0 rounded-full object-cover shadow-[0_4px_12px_rgba(28,27,25,0.1)] ring-2 ring-[#f2ede9]"
                        />
                        <div>
                          <h3 className="text-lg font-bold text-[#1c1b19]">{b.roleKo}</h3>
                          <p className="font-mono text-xs text-[#56423d]">{b.roleEn}</p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#56423d]">
                        {b.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#e6e2de] pt-3">
                      <span className="block font-mono text-[10px] text-[#56423d]">
                        제작 프로젝트
                      </span>
                      <p className="mt-1.5 text-xs font-medium text-[#1c1b19] leading-relaxed">
                        {relatedTitles.join(' · ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: WORKSHOP PHILOSOPHY (#about) */}
      <section id="about" className="w-full scroll-mt-20 bg-[#fdf8f5]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-bold tracking-wider text-[#92361e]">
              SECTION 04 / ETHOS
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1c1b19]">
              작업실 철학
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#56423d]">
              거창한 상용 소프트웨어가 아닌, 매일 마주치는 일상의 마찰을 덜어내는 3가지
              제작 기준입니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6">
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-[#e6e2de] pb-2.5">
                  <span className="font-mono text-xs font-bold text-[#92361e]">
                    01 / 시작 (ORIGIN)
                  </span>
                  <Compass className="h-4 w-4 text-[#8a726c]" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#1c1b19]">구체적인 필요에서 출발</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#56423d]">
                  모든 도구는 가족 식탁의 대화와 사소한 불편에서 출발합니다. 기존 앱이 너무
                  복잡하거나 우리 생활 패턴과 맞지 않을 때 직접 만듭니다.
                </p>
              </div>
              <p className="mt-5 border-t border-[#e6e2de] pt-3 font-mono text-[11px] text-[#56423d]">
                FOCUS: RELEVANCE OVER GENERALITY
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6">
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-[#e6e2de] pb-2.5">
                  <span className="font-mono text-xs font-bold text-[#41594c]">
                    02 / 원칙 (LEANNESS)
                  </span>
                  <Wrench className="h-4 w-4 text-[#8a726c]" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#1c1b19]">군더더기 없는 본질</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#56423d]">
                  불필요한 화면과 과한 설정을 덜어내고, 실제로 자주 누르는 핵심 흐름에만
                  집중합니다. 가족이 안심하고 쓸 수 있는 환경을 우선합니다.
                </p>
              </div>
              <p className="mt-5 border-t border-[#e6e2de] pt-3 font-mono text-[11px] text-[#56423d]">
                FOCUS: SIMPLICITY & PRIVACY
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-sm border border-[#e6e2de] bg-[#ffffff] p-6">
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-[#e6e2de] pb-2.5">
                  <span className="font-mono text-xs font-bold text-[#735b20]">
                    03 / 지속 (LIVING TOOLS)
                  </span>
                  <BookOpen className="h-4 w-4 text-[#8a726c]" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#1c1b19]">함께 고쳐 쓰는 도구</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#56423d]">
                  한 번 만들고 끝나는 것이 아니라, 직접 써보며 불편한 점을 발견할 때마다
                  수석 빌더와 주니어 빌더가 함께 다듬어 갑니다.
                </p>
              </div>
              <p className="mt-5 border-t border-[#e6e2de] pt-3 font-mono text-[11px] text-[#56423d]">
                FOCUS: LIFELONG CRAFTSMANSHIP
              </p>
            </div>
          </div>

          {/* Workshop Quote Banner */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-sm border border-[#e6e2de] bg-[#f8f3ef] p-6">
            <div className="flex items-start sm:items-center gap-4">
              <BookOpen className="h-7 w-7 shrink-0 text-[#92361e]" aria-hidden="true" />
              <div>
                <p className="text-base sm:text-lg font-bold text-[#1c1b19]">
                  &ldquo;우리가 만든 도구들이 우리 가족의 일상을 돕고, 함께한 시간을
                  기억합니다.&rdquo;
                </p>
                <p className="mt-1 font-mono text-xs text-[#56423d]">
                  — 온가족 메이커북 (Family Maker Book)
                </p>
              </div>
            </div>
            <a
              href="#projects"
              className="font-mono text-xs font-bold text-[#92361e] hover:underline whitespace-nowrap shrink-0"
            >
              모든 도구 다시 보기 ↑
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
