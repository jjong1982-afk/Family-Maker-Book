import type { PortfolioProject } from '../data/projects';

export type FilterOption = '전체' | '수석 빌더' | '주니어 빌더' | '웹 앱' | 'Windows 앱';

export const FILTER_OPTIONS: FilterOption[] = [
  '주니어 빌더',
  '수석 빌더',
  '전체',
  '웹 앱',
  'Windows 앱',
];

export function getBuilderShortTag(builder: PortfolioProject['builder']): string {
  if (builder.startsWith('수석 빌더')) return '수석 빌더';
  if (builder.startsWith('주니어 빌더')) return '주니어 빌더';
  return '함께 제작';
}

export function matchesFilter(project: PortfolioProject, filter: FilterOption): boolean {
  if (filter === '전체') return true;
  if (filter === '수석 빌더') {
    return (
      project.builder === '수석 빌더 (Lead Builder)' ||
      project.builder === '함께 제작 (Lead & Junior)'
    );
  }
  if (filter === '주니어 빌더') {
    return (
      project.filterGroup === '주니어 빌더' ||
      (project.creator !== undefined && project.creator !== 'me') ||
      project.builder.includes('주니어') ||
      project.builder === '함께 제작 (Lead & Junior)'
    );
  }
  return project.filterGroup === filter;
}

export function matchesSearchQuery(project: PortfolioProject, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    project.number,
    project.name,
    project.type,
    project.category,
    project.summary,
    project.purpose,
    project.builder,
    project.tools.join(' '),
    project.tags.join(' '),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

