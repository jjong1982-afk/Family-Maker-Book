import { ExternalLink } from 'lucide-react';
import { ManagedProject, PUBLISH_PLATFORM_PRESETS } from '../data/projects';

export type PlatformFilter =
  | '전체'
  | (typeof PUBLISH_PLATFORM_PRESETS)[number]
  | '주니어 빌더';

export const PLATFORM_FILTERS: PlatformFilter[] = [
  '전체',
  ...PUBLISH_PLATFORM_PRESETS,
  '주니어 빌더',
];

export function getSafeDeployUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

export function renderTextWithClickableUrls(text: string) {
  const parts = text.split(/(https?:\/\/[^\s)<>]+)/g);
  return parts.map((part, idx) => {
    if (/^https?:\/\/[^\s)<>]+$/i.test(part)) {
      return (
        <a
          key={`${idx}-${part}`}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-mono text-[#92361e] underline decoration-[#92361e]/40 hover:text-[#b24d33] break-all"
        >
          <span>{part}</span>
          <ExternalLink className="inline h-3 w-3 shrink-0" />
        </a>
      );
    }
    return <span key={`${idx}-txt`}>{part}</span>;
  });
}

export interface PlatformAccountRow {
  platform: string;
  value: string;
}

export function getPlatformAccountRows(p: ManagedProject): PlatformAccountRow[] {
  const rows: PlatformAccountRow[] = [];
  if (p.aiStudioAccount) {
    rows.push({ platform: 'AI Studio', value: p.aiStudioAccount });
  }
  const ghValue = [p.githubAccount, p.githubRepo].filter(Boolean).join(' · ');
  if (ghValue) {
    rows.push({ platform: 'GitHub', value: ghValue });
  }
  const vercelValue = [p.vercelAccount, p.vercelProject].filter(Boolean).join(' · ');
  if (vercelValue) {
    rows.push({ platform: 'Vercel', value: vercelValue });
  }
  const fbValue = [p.firebaseAccount, p.firebaseProjectId].filter(Boolean).join(' · ');
  if (fbValue) {
    rows.push({ platform: 'Firebase', value: fbValue });
  }
  if (p.googleAccount) {
    rows.push({ platform: '기타 Google', value: p.googleAccount });
  }
  if (p.phoneNumber) {
    rows.push({ platform: '전화번호', value: p.phoneNumber });
  }
  return rows;
}

export function createBlankProject(nextNumber: string): ManagedProject {
  return {
    id: `app-${Date.now()}`,
    number: nextNumber,
    name: '',
    category: 'FAMILY · TOOL',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '웹 앱',
    status: '운영 중',
    theme: 'study',
    visualLabel: 'FAMILY TOOL',
    visualCaption: '',
    summary: '',
    purpose: '',
    highlights: [],
    tags: [],
    tools: ['AI Studio', 'Gemini'],
    link: '',
    pendingUrl: '',
    linkNote: '내부 사용 중',
    startedAt: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    updatedAt: '',
    safetyOrCheckNote: '',
    screenshots: [],
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'parksuna278@gmail.com',
    githubAccount: 'jjong1982@gmail.com',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote: '',
    isPublished: true,
  };
}

export async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('캔버스를 초기화하지 못했습니다.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
