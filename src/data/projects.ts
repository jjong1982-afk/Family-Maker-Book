export type ProjectFilterGroup = '웹 앱' | 'Windows 앱' | '주니어 빌더';

export type ProjectTheme = 'study' | 'market' | 'zami' | 'pdf' | 'edu' | 'family';

export type BuilderRole =
  | '수석 빌더 (Lead Builder)'
  | '주니어 빌더 (Junior Builder)'
  | '함께 제작 (Lead & Junior)';

export type CreatorType = 'me' | 'junior' | 'together';

export const PUBLISH_PLATFORM_PRESETS = [
  'AI Studio',
  'Vercel',
  'Firebase Hosting',
  'GitHub Pages',
  '로컬 빌드 (Windows)',
  '내부 테스트',
] as const;

export const TOOL_PRESETS = [
  'AI Studio',
  'Gemini',
  'GPT',
  'Codex',
  '안티그래비티(Antigravity)',
  'Stitch',
  'Firebase',
  'React',
  'Tailwind CSS',
  'Visual Studio Code',
  'PowerShell',
] as const;

export const LOCAL_STORAGE_RECOVERY_KEY = 'family_maker_book_projects_v2';

export interface ProjectScreenshot {
  id: string;
  dataUrl: string;
  label?: string; // 썸네일 탭용 짧은 라벨 (예: '홈 화면', '부모 관제')
  caption: string;
  layout?: 'card' | 'tall-mobile' | 'tall-desktop'; // 긴 모바일/데스크톱 스크롤 캡처 여부
}

export interface PortfolioProject {
  id: string;
  number: string;
  name: string;
  category: string;
  filterGroup: ProjectFilterGroup;
  builder: BuilderRole;
  creator?: CreatorType;
  type: string;
  status: string;
  theme: ProjectTheme;
  visualLabel: string;
  visualCaption: string;
  summary: string;
  purpose: string;
  highlights: string[];
  tags: string[];
  tools: string[]; // 제작에 활용한 AI · 개발 도구
  link: string; // 외부 방문자에게 공개 확정된 경우에만 입력
  pendingUrl?: string; // 전달되었으나 접근성·공개 상태 확인이 필요한 참고 주소
  linkNote: string; // link가 비어 있을 때 표시되는 안내 문구
  startedAt: string; // 제작 시작일 (모르면 빈 문자열 '')
  updatedAt: string; // 최근 수정일 (모르면 빈 문자열 '')
  safetyOrCheckNote: string; // 공개 전 확인 필요 사항
  screenshots: ProjectScreenshot[]; // 스크린샷 갤러리 (정적 자산 경로 또는 업로드 이미지)
}

export interface PrivateAppFields {
  publishPlatform: string; // 퍼블리쉬 위치 (배포 플랫폼) — 비공개 콘솔 전용
  aiStudioAccount: string; // AI Studio 제작/퍼블리시 계정 — 비공개 콘솔 전용
  githubAccount: string; // GitHub 로그인/소유 계정 — 비공개 콘솔 전용
  vercelAccount: string; // Vercel 로그인/배포 계정 — 비공개 콘솔 전용
  firebaseAccount: string; // Firebase 콘솔 관리 계정 — 비공개 콘솔 전용
  googleAccount: string; // 기타/레거시 Google 계정 — 비공개 콘솔 전용
  phoneNumber: string; // 연결 전화번호 — 비공개 콘솔 전용
  githubRepo: string; // GitHub ID / 저장소 — 비공개 콘솔 전용
  vercelProject: string; // Vercel ID / 프로젝트 — 비공개 콘솔 전용
  firebaseProjectId: string; // Firebase 프로젝트 ID — 비공개 콘솔 전용
  architectureNote: string; // 아키텍처·운영 메모 — 비공개 콘솔 전용
  isPublished: boolean; // 공개 전시관(/showcase) 진열 여부
  ownerUid?: string;
  createdAt?: unknown;
  syncedAt?: unknown;
}

export interface ManagedProject extends PortfolioProject, PrivateAppFields {
  creator: CreatorType;
}

export const PORTFOLIO_BRAND = {
  koName: '온가족 메이커북',
  enName: 'Family Maker Book',
  builders: [
    {
      roleKo: '수석 빌더',
      roleEn: 'Lead Builder',
      description: '직접 만들어 보고 고쳐 나가는 작업실의 중심',
    },
    {
      roleKo: '주니어 빌더',
      roleEn: 'Junior Builder',
      description: '수석 빌더 옆에서 함께 만들고 고쳐 나가는 든든한 동료',
    },
  ],
} as const;

/**
 * 프로젝트 소개, 상태, 제작 시작일, 활용 도구, 확인된 링크, 스크린샷을 관리하는 기본 목록입니다.
 * - 시작일(startedAt)은 확인된 날짜만 기재하며, 최근 수정일(updatedAt)은 확인 전까지 빈 문자열('')로 둡니다.
 * - link는 외부 공개 안전성과 접근 권한이 확인된 경우에만 입력합니다.
 * - 제작 시작일 연대기 순(2026.10.06 → 10.08 → 10.26 → 10.28 → 11.17 → 11.24)으로 정렬되어 있습니다.
 */
export const INITIAL_PROJECTS: ManagedProject[] = [
  {
    id: 'sol-daye-study',
    number: '01',
    name: '솔 & 다예 공부통장',
    category: 'FAMILY · STUDY',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '가족용 웹 앱',
    status: '가족 실제 사용 중 · Vercel 퍼블리시',
    theme: 'study',
    publishPlatform: 'Vercel',
    aiStudioAccount: '',
    githubAccount: '',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: 'sol-daye-study-app',
    firebaseProjectId: '',
    architectureNote:
      'jjong1982@gmail.com Vercel 계정 배포 · 배포주소: https://sol-daye-study-app.vercel.app/parent (부모) · https://sol-daye-study-app.vercel.app/sol (솔이) · https://sol-daye-study-app.vercel.app/daye (다예)',
    isPublished: true,
    visualLabel: 'STUDY LEDGER',
    visualCaption: '공부 적립 · 기기 시간 관리',
    summary:
      '아이들이 스스로 공부 시간을 적립하고, 부모가 스마트폰·태블릿 사용 시간을 함께 관리하는 가족용 학습 기록 앱입니다.',
    purpose:
      '매일 반복되는 공부 확인과 기기 사용 약속을 말로 실랑이하지 않고, 아이와 부모가 같은 기준표로 투명하게 보기 위해 만들었습니다.',
    highlights: [
      '솔이·다예 전용 학습 체크리스트와 부모 전용 관제 대시보드 구성',
      '레벨업 진화 시스템, 이달의 칭찬 리포트, AI 학습 코치 응원 및 월간 달력',
      '주말·공휴일 50% 가산 및 5일 연속 +180분 보너스 규칙 자동 반영',
    ],
    tags: ['가족용 웹 앱', '학습 기록', '실시간 반영'],
    tools: ['Gemini', 'PowerShell', 'Visual Studio Code', 'Vercel'],
    link: 'https://sol-daye-study-app.vercel.app/parent',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 7장 보기)',
    startedAt: '2026.10.06',
    updatedAt: '',
    safetyOrCheckNote:
      'Vercel 라이브 링크 연결 및 스크린샷 7장 정적 연결 완료 · 최근 수정일(updatedAt) 확인 필요',
    screenshots: [
      {
        id: 'sol-daye-home',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.30.25_3269fb91.png',
        label: '메인 홈',
        caption: '솔 & 다예 공부통장 메인 홈 — 솔이 · 다예 · 부모 관제 대시보드 진입 화면',
        layout: 'card',
      },
      {
        id: 'sol-study-screen',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.27.12_216ffd88.png',
        label: '솔이 통장',
        caption: '솔이의 공부 통장 — 응원 한마디, 레벨·잔액, 일일 체크리스트, 월간 학습 달력 (스크롤 가능)',
        layout: 'tall-mobile',
      },
      {
        id: 'daye-study-screen',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.28.49_ec38d043.png',
        label: '다예 통장',
        caption: '다예의 공부 통장 — 맞춤형 체크리스트, 기분 이모지 메모, 월간 학습 달력 (스크롤 가능)',
        layout: 'tall-mobile',
      },
      {
        id: 'parent-dashboard',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.25.38_24ea7443.png',
        label: '부모 관제',
        caption: '부모 전용 대시보드 — 두 아이 누적 현황, 미디어 차감, AI 7일 습관 리포트, 응원 보내기 (스크롤 가능)',
        layout: 'tall-mobile',
      },
      {
        id: 'monthly-praise',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.30.02_adf576e1.png',
        label: '칭찬 리포트',
        caption: '월간 칭찬 리포트 — 공부한 날, 독서 완독, 메인 공부 완주 및 총 획득 시간 요약',
        layout: 'card',
      },
      {
        id: 'level-system',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.29.45_38076b4f.png',
        label: '레벨 시스템',
        caption: '레벨업 시스템 안내 — 1,000포인트마다 레벨업 및 5단계 캐릭터 진화표',
        layout: 'card',
      },
      {
        id: 'study-rules',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.29.18_9a7cc6cd.png',
        label: '공부 규칙',
        caption: '공부통장 규칙표 — 매일 미션 포인트와 주말·공휴일 50% · 5일 연속 +180분 보너스 안내',
        layout: 'card',
      },
    ],
  },
  {
    id: 'zami-research',
    number: '02',
    name: '자미웅략 · ZAMI Research',
    category: 'CULTURE · REPORT',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '명리·자미 전략 웹 앱',
    status: '라이브 배포 중 · Vercel 퍼블리시',
    theme: 'zami',
    publishPlatform: 'Vercel',
    aiStudioAccount: '',
    githubAccount: '',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: 'family-life-ai-app-v261019',
    firebaseProjectId: '',
    architectureNote:
      'jjong1982@gmail.com Vercel 계정 배포 · 3계층 분리(증거 계층 · 17개 독자 계산 엔진 · AI 해석 계층) 명리 전략 분석 웹 앱',
    isPublished: true,
    visualLabel: 'ZAMI RESEARCH',
    visualCaption: '17대 계산 엔진 · 평생 명운 대백과',
    summary:
      '사주추명학과 정통 자미두수 12궁 포국, 17개 독자 계산 엔진을 결합해 평생 명운 대백과와 인물 궤적 대조 리포트를 생성하는 웹 앱입니다.',
    purpose:
      '단순 운세 풀이가 아니라 "Evidence before Interpretation(해석에 앞서 증거를)" 원칙 아래, 자체 계산 엔진과 역사적 인물 데이터를 토대로 자기 이해와 인생 전략을 차분히 살피기 위해 만들었습니다.',
    highlights: [
      '사주 원국·정통 자미두수 12궁 4x4 명반도 및 제1~7장 종합 전략 총람·PDF 백서 생성',
      '증거 계층·17개 독자 계산 엔진·AI 해석 계층을 분리한 3계층 파이프라인',
      '역사적 인물 1,000+ DB 평행 궤적 대조(인물도서관) 및 Vercel 라이브 서비스 운영',
    ],
    tags: ['자미두수', '17대 계산 엔진', '명운 대백과'],
    tools: ['Gemini', 'GPT', '안티그래비티(Antigravity)', 'Codex', 'Stitch', 'Vercel'],
    link: 'https://family-life-ai-app-v261019.vercel.app/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 5장 보기)',
    startedAt: '2026.10.08',
    updatedAt: '',
    safetyOrCheckNote:
      'Vercel 라이브 주소 및 스크린샷 5장 정적 연결 완료 · 최근 수정일(updatedAt) 확인 필요',
    screenshots: [
      {
        id: 'zami-toc',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.40.57_167caa1b.png',
        label: '전체 목차 · 총람',
        caption:
          '자미웅략(紫微雄略) 종합 전략 총람 — 제1~7장 목차 및 오늘·미래 운세 마스터플랜',
        layout: 'card',
      },
      {
        id: 'zami-manifesto',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.42.08_38cae170.png',
        label: '브랜드 선언문',
        caption:
          'ZAMI Research 공식 브랜드 소개 및 기술 선언문 — "Evidence before Interpretation" 3계층 분리 원칙',
        layout: 'card',
      },
      {
        id: 'zami-engines',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.42.47_8cd93207.png',
        label: '17대 계산 엔진',
        caption:
          '17개 독립 계산 엔진 및 3대 핵심 분석 영역 — 사주·자미 입체 포국, 80~100P 백서, 인물 1,000+ DB',
        layout: 'card',
      },
      {
        id: 'zami-full-dossier',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.43.46_1e4a941d.png',
        label: '평생 명운 대백과',
        caption:
          'Google 님 평생 명운 대백과 전체 스크롤 — 서문, 제1~7장, 인물도서관 TOP 5 및 평행 궤적 대조 (스크롤 가능)',
        layout: 'tall-desktop',
      },
      {
        id: 'zami-logo',
        dataUrl: '/assets/aistudio/zami_woongryak_logo2_87775af2.png',
        label: '브랜드 심볼',
        caption: '자미웅략(ZAMI Research) 공식 심볼 로고 — 제왕의 별과 천문 나침반 엠블럼',
        layout: 'card',
      },
    ],
  },
  {
    id: 'my-score-snu',
    number: '03',
    name: '내점수면 (내 점수면 서울대 갈 수 있을까?)',
    category: 'EDU · QUIZ & AI',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: 'PWA 통합 에듀테크 앱',
    status: '라이브 배포 중 · 주니어 빌더 첫 작품',
    theme: 'edu',
    publishPlatform: 'AI Studio',
    aiStudioAccount: '',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote: '주니어 빌더 첫 단독 제작 프로젝트 — 5대 대상군 진단, 정규분포 백분위, Gemini 1:1 AI 오답 해설, PWA 지원',
    isPublished: true,
    visualLabel: 'SNU SCORE SIMULATOR',
    visualCaption: '전 연령 진단 · 백분위 · AI 오답 코치',
    summary:
      '유치원생부터 고등학생(수능형)·성인까지 5대 학습 대상군별 학업 성취도를 진단하고, 정규분포 기반 전국·지역 백분위와 서울대 등 6단계 대학 진학 라인, 1:1 AI 오답 클리닉을 제공하는 PWA 에듀테크 앱입니다.',
    purpose:
      '연령대에 맞는 문제 풀이부터 중복 출제를 막는 무작위 출제(Recency Filtering), AI 오답 해설, 데일리 3문제 루틴, 학교·지역 대항전까지 스스로 재미있게 실력을 점검하기 위해 주니어 빌더가 직접 만들었습니다.',
    highlights: [
      '유치원~고등·성인 5개 대상군 격리 문제 풀(고등부 150문항+) 및 중복 문제 0개 Fisher-Yates 무작위 출제',
      '정규분포 누적확률(Normal CDF) 기반 전국·17개 시·도 백분위 및 서울대 등 6단계 대학 지원 라인 예측',
      'Gemini 1:1 AI 오답 해설 톡, 레이더 차트 성적표 PNG 저장, 학교·지역 대항전 및 PWA 홈 화면 앱 설치 지원',
    ],
    tags: ['에듀테크', '백분위진단', 'AI오답코치', 'PWA'],
    tools: ['Gemini', 'Google AI Studio'],
    link: 'https://snu-score.ai.studio/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 3장 보기)',
    startedAt: '2026.10.26',
    updatedAt: '',
    safetyOrCheckNote:
      '라이브 링크 연결 및 모바일 스크린샷 3장 정적 연결 완료 · 최근 수정일(updatedAt) 확인 필요',
    screenshots: [
      {
        id: 'snu-score-home',
        dataUrl: '/assets/aistudio/snu_score_home_clean.png',
        label: '메인 홈',
        caption:
          '내점수면 메인 홈 — 유치원생·초등학생·중학생·고등학생(수능/모의고사형) 대상군 선택 및 앱 설치·다크모드 지원',
        layout: 'tall-mobile',
      },
      {
        id: 'snu-score-quiz',
        dataUrl: '/assets/aistudio/snu_score_quiz_clean.png',
        label: '진단 테스트',
        caption:
          '고등학생 사회 진단 테스트 화면 — 난이도·단원 개념 태그와 4지선다 문제 풀이 인터페이스',
        layout: 'tall-mobile',
      },
      {
        id: 'snu-score-daily',
        dataUrl: '/assets/aistudio/snu_score_daily_clean.png',
        label: '데일리 챌린지',
        caption:
          '오늘의 데일리 3문제 루틴 — 연령 맞춤형 하루 3문제로 꾸준히 도전하는 미니 챌린지 모달',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'price-tracker',
    number: '04',
    name: '음료·식자재 최저가 트래커',
    category: 'LIVING · PRICE',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '생활 구매 보조 웹 앱',
    status: '라이브 배포 중 · AI Studio 퍼블리시',
    theme: 'market',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'paris11741@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      'paris11741@gmail.com 계정으로 AI Studio에서 퍼블리쉬 · 다담몰 직배송·쇼핑몰 3사 실결제 단가 및 120일 최저가 비교 트래커',
    isPublished: true,
    visualLabel: 'UNIT PRICE TRACKER',
    visualCaption: '채널별 단가 · 전단지 기록',
    summary:
      '여러 쇼핑몰의 상품가와 배송비를 함께 비교하고, 다담 직배송 품목과 음료·식자재 단가를 한눈에 확인하는 장보기·발주 보조 도구입니다.',
    purpose:
      '자주 사는 음료와 식자재의 1박스 실결제금액과 1개당·캔당 체감 단가를 바로 비교해 불필요한 지출을 줄이는 데 초점을 맞췄습니다.',
    highlights: [
      '다담 직배송·다담 추천·음료·공산품·파워식자재 탭 및 1줄·카드형 보기 전환',
      '쿠팡·네이버·에누리 실결제금액·캔당 단가 비교 및 120일 최저가 마크(🔥)·추이 그래프',
      '직링크 고정, 1분 실무 사용 가이드, 말로 등록 & AI 자동 기록',
    ],
    tags: ['장보기 도우미', '단가 비교', '직배송 트래커'],
    tools: ['AI Studio', 'GPT', '안티그래비티(Antigravity)'],
    link: 'https://dayemall.ai.studio/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 3장 보기)',
    startedAt: '2026.10.28',
    updatedAt: '',
    safetyOrCheckNote:
      'AI Studio 라이브 주소(dayemall.ai.studio) 및 스크린샷 3장 정적 연결 완료 · 최근 수정일(updatedAt) 확인 필요',
    screenshots: [
      {
        id: 'price-tracker-beverage',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.34.13_e30256fc.png',
        label: '음료·공산품 비교',
        caption:
          '음료·공산품 단가 비교 — 쿠팡·네이버·에누리 실결제금액, 캔당 단가 및 120일 최저가 배지',
        layout: 'card',
      },
      {
        id: 'price-tracker-direct',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.32.09_7df20ddb.png',
        label: '다담 직배송 목록',
        caption:
          '다담몰 직배송 식자재 전용 목록 — 29종 품목 검색, 카테고리 필터 및 120일 최저가 마크 (스크롤 가능)',
        layout: 'tall-desktop',
      },
      {
        id: 'price-tracker-guide',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.33.27_b65413cc.png',
        label: '1분 실무 가이드',
        caption:
          '1분 실무 사용 가이드 — 직링크 고정, 1박스 실결제금액 확인 및 말로 등록 AI 자동 기록 안내',
        layout: 'card',
      },
    ],
  },
  {
    id: 'pdf-to-jpg',
    number: '05',
    name: 'PDF to JPG',
    category: 'WINDOWS · UTILITY',
    filterGroup: 'Windows 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: 'Windows 데스크톱 앱',
    status: '로컬 빌드 · 스크린샷 소개',
    theme: 'pdf',
    publishPlatform: '로컬 빌드 (Windows)',
    aiStudioAccount: '',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      'Codex(Google 로그인 · 계정 미확인으로 공란 유지)를 활용해 제작 · Windows 탐색기 컨텍스트 메뉴(우클릭) 연동 PDF → JPG 변환 유틸리티',
    isPublished: true,
    visualLabel: 'DESKTOP CONVERTER',
    visualCaption: '우클릭 한 번 · 같은 폴더 즉시 저장',
    summary:
      '기존 변환 프로그램을 매번 켜거나 저장 위치를 고르지 않고, 마우스 우클릭 한 번으로 PDF가 있는 그 폴더 그대로 JPG로 변환하는 Windows 데스크톱 앱입니다.',
    purpose:
      '시중의 비슷한 변환 도구들은 실행 후 저장 경로를 다시 지정해야 하는 번거로움이 있어, 마우스 우클릭 한 번만으로 지금 보고 있는 폴더 안에 바로 이미지가 저장되도록 직접 만들었습니다.',
    highlights: [
      'PDF 파일 마우스 우클릭 한 번으로 현재 폴더에 즉시 JPG 변환·저장',
      '앱 창에서 드래그 앤 드롭·파일 선택 및 지정 폴더 저장도 함께 지원',
      '공유용 ZIP 파일의 외부 공개 다운로드 호스팅 및 타 PC 실행 점검 필요',
    ],
    tags: ['Windows 앱', '우클릭 변환', '로컬 유틸리티'],
    tools: ['GPT', 'Codex'],
    link: '',
    linkNote: '배포 다운로드 주소 확인 필요 (스크린샷 1장 보기)',
    startedAt: '2026.11.17',
    updatedAt: '',
    safetyOrCheckNote:
      '스크린샷 1장 정적 연결 완료 · 공개 다운로드 호스팅, 다른 PC 실행 확인 및 최근 수정일(updatedAt) 확인 필요',
    screenshots: [
      {
        id: 'pdf-to-jpg-main',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.39.13_b5c366a3.png',
        label: '메인 변환 창',
        caption:
          'PDF to JPG 메인 화면 — 드래그 앤 드롭, 각 PDF와 같은 폴더 저장 옵션 및 우클릭 즉시 변환 지원',
        layout: 'card',
      },
    ],
  },
  {
    id: 'family-maker-book',
    number: '06',
    name: '온가족 메이커북 (Family Maker Book)',
    category: 'ARCHIVE · PORTFOLIO',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '가족 포트폴리오 웹 앱',
    status: 'Vercel 배포 전환 준비 · AI Studio 운영 중',
    theme: 'family',
    publishPlatform: 'Vercel',
    aiStudioAccount: 'paris11741@gmail.com',
    githubAccount: 'jjong1982@gmail.com',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: 'jjong1982@gmail.com',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: 'family-maker-book (전환 예정)',
    firebaseProjectId: 'ai-studio-applet-webapp-e8181',
    architectureNote:
      'GitHub·Vercel 전환 계정: jjong1982@gmail.com · 기존 AI Studio 계정: paris11741@gmail.com · Firebase 프로젝트: ai-studio-applet-webapp-e8181 (이전 메모: independent-battery-tsmzh) · 공개 전시관(/showcase)과 비공개 통합 관리 콘솔(/apps) 분리 동기화',
    isPublished: true,
    visualLabel: 'FAMILY MAKER BOOK',
    visualCaption: '가족 도구 아카이브 · 통합 관리 콘솔',
    summary:
      '수석 빌더와 주니어 빌더가 가족의 일상에서 발견한 불편함을 직접 도구로 만들어 기록하고, 공개 전시관과 비공개 통합 관리 콘솔을 통해 함께 다듬어 나가는 온가족 메이커북 포트폴리오입니다.',
    purpose:
      '가족이 만든 웹 앱과 데스크톱 유틸리티, 주니어 빌더의 첫 프로젝트를 제작 연대기 순으로 보존하고 운영 계정과 배포 위치까지 안전하게 분리 관리하기 위해 만들었습니다.',
    highlights: [
      '방문자용 공개 전시관(/showcase)과 Google 로그인 기반 비공개 관리 콘솔(/apps) 원자적 분리 저장',
      'Cloud Firestore 실시간 동기화 및 기존 로컬 데이터·스크린샷 안전 복구·병합',
      '수석 빌더·주니어 빌더 연대기 카탈로그, 상세 모달, AI 컨텍스트 복사 지원',
    ],
    tags: ['가족포트폴리오', '아카이브', '관리콘솔', 'Firestore'],
    tools: ['AI Studio', 'Gemini', 'Firebase', 'React', 'Tailwind CSS', 'Vercel'],
    link: 'https://ais-pre-zmkycno7gpjpqzjvendsew-29769361844.asia-northeast1.run.app',
    linkNote: '라이브 서비스 접속 가능',
    startedAt: '2026.11.24',
    updatedAt: '2026.11.29',
    safetyOrCheckNote:
      'Vercel 전환 설정(vercel.json) 및 가이드 반영 완료 · Vercel 배포 후 Firebase 승인 도메인 등록 필요',
    screenshots: [
      {
        id: 'family-maker-book-cover',
        dataUrl: '/assets/aistudio/image_4d69f092.png',
        label: '메인 아카이브',
        caption:
          '온가족 메이커북 (Family Maker Book) — 히어로 아카이브 및 등록 도구 목록 화면',
        layout: 'card',
      },
    ],
  },
  {
    id: 'jinan-fresh',
    number: '07',
    name: '진안프레쉬유통',
    category: 'CORPORATE · AGRI',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '농업법인 기업 소개 웹 앱',
    status: '라이브 배포 중 · AI Studio 퍼블리시',
    theme: 'market',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'songjung1011201@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      'songjung1011201@gmail.com 계정으로 AI Studio에서 퍼블리쉬 · 작업주소: https://ai.studio/apps/99683d83-a259-47c8-ba51-c32caf9d0c67?fullscreenApplet=true',
    isPublished: true,
    visualLabel: 'JINAN FRESH',
    visualCaption: '산지 생산 · 선별 · 물류 직결 연결',
    summary:
      '농업회사법인 진안프레쉬유통 주식회사는 산지와 소비지 사이의 거리를 줄이고, 농산물이 지닌 본래의 신선함과 가치가 손상되지 않도록 수확·선별·보관·배송의 기본 과정을 정직하게 연결하는 기업 소개 웹 앱입니다.',
    purpose:
      '화려한 수식이나 단기적인 규모 확장보다, 수확부터 선별·보관·배송에 이르는 기본 과정을 정확히 지켜 거래처와 생산자 모두에게 신뢰를 전하고자 만들었습니다.',
    highlights: [
      '01 농작물 재배 및 생산 · 02 농산물 유통·가공·판매 · 03 식자재 공급 · 04 물류 및 보관 관리 4대 사업영역 구성',
      '전북특별자치도 진안군 부귀면 산지 환경과 법인 형태·본점 소재지·대표 이메일(bizjy82@naver.com) 안내',
      '원물 선별·등급 분류·세척 소포장·적정 온도 보관 등 실무 중심의 차분한 기업 소개 아키텍처 구현',
    ],
    tags: ['기업웹앱', '농업법인', '진안프레쉬유통', '식자재물류'],
    tools: ['AI Studio', 'Gemini', 'React', 'Tailwind CSS'],
    link: 'https://jinanfresh.ai.studio/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 2장 보기)',
    startedAt: '2026.11.24',
    updatedAt: '2026.11.29',
    safetyOrCheckNote:
      '공개 라이브 주소(jinanfresh.ai.studio) 및 스크린샷 2장 연결 완료 · 작업주소·작업계정 비공개 /apps 전용 격리',
    screenshots: [
      {
        id: 'jinan-fresh-hero',
        dataUrl: '/assets/aistudio/_____2026-11-29_221255_17533cb8.png',
        label: '메인 홈 · 회사소개',
        caption:
          '진안프레쉬유통 메인 홈 — 전북특별자치도 진안군 부귀면 산지 전경 및 법인 개요·회사소개',
        layout: 'card',
      },
      {
        id: 'jinan-fresh-business',
        dataUrl: '/assets/aistudio/_____2026-11-29_221347_41d882b6.png',
        label: '4대 사업영역',
        caption:
          '진안프레쉬유통 사업영역 — 농작물 재배·생산, 유통·가공·판매, 식자재 공급, 물류·보관 관리 4대 핵심 기능',
        layout: 'card',
      },
    ],
  },
  {
    id: 'filter-note',
    number: '08',
    name: '필터노트 (FilterNote)',
    category: 'OPERATIONS · FILTER',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '정수기 필터 관리 클라우드 웹앱',
    status: '라이브 배포 중 · Vercel 퍼블리시',
    theme: 'edu',
    publishPlatform: 'Vercel',
    aiStudioAccount: 'parksuna278@gmail.com',
    githubAccount: 'parksuna278@gmail.com',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: 'puretrack-filter-manager',
    firebaseProjectId: '',
    architectureNote:
      'AI Studio · GitHub 계정: parksuna278@gmail.com · Vercel 배포 계정: jjong1982@gmail.com (puretrack-filter-manager) · 다지점 정수기 필터 수명·교체 이력, 실물 필터 게이지·신호등, 10~12개월 구매 수량 계산, Google 로그인 PC·모바일 실시간 동기화',
    isPublished: true,
    visualLabel: 'PURETRACK FILTER NOTE',
    visualCaption: '실물 필터 게이지·신호등 · 10~12개월 구매 계산',
    summary:
      '여러 지점의 정수기를 필터 수명과 교체 이력으로 한 화면에 관리하고, 실물 필터 게이지와 신호등으로 상태를 즉시 확인하는 클라우드 웹앱입니다.',
    purpose:
      '지점별 필터의 남은 기간을 직관적으로 확인해 바로 교체 기록을 남기고, 실제 교체일과 창고 재고를 반영해 10~12개월 구매 수량까지 자동 계산하기 위해 만들었습니다.',
    highlights: [
      '한눈에 보는 필터 상태: 지점별 필터(1~4단계)의 남은 기간을 실물 필터 게이지와 신호등으로 즉시 확인하고 바로 교체 기록 저장',
      '10~12개월 구매 수량 계산: 실제 교체일과 창고 재고를 반영해 단계별로 몇 개의 필터를 사야 하는지 자동 계산',
      '언제 어디서나 동기화: Google 로그인으로 휴대폰과 PC가 실시간 연동',
    ],
    tags: ['필터관리', '실물게이지', '구매수량계산', '실시간동기화'],
    tools: ['AI Studio', 'Gemini', 'React', 'Tailwind CSS', 'Vercel'],
    link: 'https://puretrack-filter-manager.vercel.app/',
    linkNote: '라이브 서비스 접속 가능',
    startedAt: '2026.11.29',
    updatedAt: '2026.11.29',
    safetyOrCheckNote:
      'Vercel 라이브 주소 및 메인 스크린샷 연결 완료 · AI Studio·GitHub(parksuna278) · Vercel(jjong1982) 계정 비공개 /apps 분리 격리',
    screenshots: [
      {
        id: 'filter-note-home',
        dataUrl: '/assets/aistudio/_____2026-11-29_205149_45fe74ad.png',
        label: '메인 안내 화면',
        caption:
          '필터노트 메인 화면 — 다지점 정수기 1~4단계 필터 경과 추적, 10~12개월 발주 계산기 및 기본 등록 지원 지점 안내',
        layout: 'card',
      },
    ],
  },
];

export function inferCreator(builder: string, explicitCreator?: string): CreatorType {
  if (explicitCreator === 'me' || explicitCreator === 'junior' || explicitCreator === 'together') {
    return explicitCreator;
  }
  if (builder.includes('함께')) return 'together';
  if (builder.includes('주니어')) return 'junior';
  return 'me';
}

export function sortProjectsChronologically<T extends { number: string; startedAt?: string }>(
  list: T[]
): T[] {
  return [...list].sort((a, b) => {
    const dateA = (a.startedAt || '9999.99.99').trim();
    const dateB = (b.startedAt || '9999.99.99').trim();
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    return a.number.localeCompare(b.number, 'en', { numeric: true });
  });
}

export function sanitizeProjectId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || `app-${Date.now()}`).slice(0, 128);
}

export function normalizeScreenshots(raw: unknown): ProjectScreenshot[] {
  if (!Array.isArray(raw)) return [];
  const results: ProjectScreenshot[] = [];
  for (let idx = 0; idx < Math.min(raw.length, 20); idx += 1) {
    const item = raw[idx];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<ProjectScreenshot>;
    if (typeof obj.dataUrl !== 'string' || !obj.dataUrl.trim()) continue;
    const shot: ProjectScreenshot = {
      id: sanitizeProjectId(typeof obj.id === 'string' && obj.id ? obj.id : `shot-${idx + 1}`),
      dataUrl: obj.dataUrl.slice(0, 700000),
      caption: typeof obj.caption === 'string' ? obj.caption.slice(0, 300) : '',
      layout:
        obj.layout === 'tall-mobile' || obj.layout === 'tall-desktop' || obj.layout === 'card'
          ? obj.layout
          : 'card',
    };
    if (typeof obj.label === 'string' && obj.label.trim()) {
      shot.label = obj.label.slice(0, 60);
    }
    results.push(shot);
  }
  return results;
}

export function toShowcasePayload(
  project: ManagedProject,
  ownerUid: string,
  createdAtValue: unknown,
  syncedAtValue: unknown
): Record<string, unknown> {
  const cleanId = sanitizeProjectId(project.id);
  const cleanName = (project.name || '').trim().slice(0, 120) || '이름 없는 앱';
  const payload: Record<string, unknown> = {
    id: cleanId,
    number: (project.number || '').trim().slice(0, 16) || '01',
    name: cleanName,
    category: (project.category || 'FAMILY · TOOL').trim().slice(0, 60),
    filterGroup: project.filterGroup || '웹 앱',
    builder: project.builder || '수석 빌더 (Lead Builder)',
    creator: inferCreator(project.builder, project.creator),
    type: (project.type || '웹 앱').trim().slice(0, 80),
    status: (project.status || '운영 중').trim().slice(0, 100),
    theme: project.theme || 'study',
    visualLabel: (project.visualLabel || 'FAMILY TOOL').trim().slice(0, 80),
    visualCaption: (project.visualCaption || '').trim().slice(0, 160),
    summary: (project.summary || '').trim().slice(0, 2500) || cleanName,
    purpose: (project.purpose || '').trim().slice(0, 2500),
    highlights: (project.highlights || []).map((h) => String(h).slice(0, 300)).slice(0, 10),
    tags: (project.tags || []).map((t) => String(t).slice(0, 50)).slice(0, 12),
    tools: (project.tools || []).map((t) => String(t).slice(0, 60)).slice(0, 15),
    link: (project.link || '').trim().slice(0, 500),
    linkNote: (project.linkNote || '').trim().slice(0, 200),
    startedAt: (project.startedAt || '').trim().slice(0, 30),
    updatedAt: (project.updatedAt || '').trim().slice(0, 30),
    screenshots: normalizeScreenshots(project.screenshots),
    ownerUid: ownerUid.slice(0, 128),
    createdAt: createdAtValue,
    syncedAt: syncedAtValue,
  };
  if (project.pendingUrl && project.pendingUrl.trim()) {
    payload.pendingUrl = project.pendingUrl.trim().slice(0, 500);
  }
  return payload;
}

export function toPrivateAppPayload(
  project: ManagedProject,
  ownerUid: string,
  createdAtValue: unknown,
  syncedAtValue: unknown
): Record<string, unknown> {
  const base = toShowcasePayload(project, ownerUid, createdAtValue, syncedAtValue);
  return {
    ...base,
    publishPlatform: (project.publishPlatform || '').trim().slice(0, 80),
    aiStudioAccount: (project.aiStudioAccount || '').trim().slice(0, 120),
    githubAccount: (project.githubAccount || '').trim().slice(0, 120),
    vercelAccount: (project.vercelAccount || '').trim().slice(0, 120),
    firebaseAccount: (project.firebaseAccount || '').trim().slice(0, 120),
    googleAccount: (project.googleAccount || '').trim().slice(0, 120),
    phoneNumber: (project.phoneNumber || '').trim().slice(0, 40),
    githubRepo: (project.githubRepo || '').trim().slice(0, 160),
    vercelProject: (project.vercelProject || '').trim().slice(0, 160),
    firebaseProjectId: (project.firebaseProjectId || '').trim().slice(0, 128),
    architectureNote: (project.architectureNote || '').trim().slice(0, 4000),
    safetyOrCheckNote: (project.safetyOrCheckNote || '').trim().slice(0, 500),
    isPublished: project.isPublished !== false,
  };
}
