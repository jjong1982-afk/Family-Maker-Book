import { ExternalLink } from 'lucide-react';
import { getSafeExternalUrl, ManagedProject, PUBLISH_PLATFORM_PRESETS } from '../data/projects';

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
  const safe = getSafeExternalUrl(rawUrl);
  return safe || null;
}

export function renderTextWithClickableUrls(text: string) {
  const parts = text.split(/(https?:\/\/[^\s)<>]+)/g);
  return parts.map((part, idx) => {
    const safeUrl = /^https?:\/\/[^\s)<>]+$/i.test(part) ? getSafeExternalUrl(part) : '';
    if (safeUrl) {
      return (
        <a
          key={`${idx}-${safeUrl}`}
          href={safeUrl}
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

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 700000;

export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error('PNG, JPEG, WebP, GIF 형식의 이미지 파일만 업로드할 수 있습니다.');
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('이미지 파일 크기는 최대 15MB까지 허용됩니다.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width <= 0 || height <= 0) {
          reject(new Error('유효하지 않은 이미지 크기입니다.'));
          return;
        }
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
        let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        if (dataUrl.length > MAX_DATA_URL_LENGTH) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        if (dataUrl.length > MAX_DATA_URL_LENGTH) {
          reject(new Error('압축 후에도 이미지가 너무 큽니다. 더 작은 이미지를 선택해 주세요.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
