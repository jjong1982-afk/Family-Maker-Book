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
  'Netlify',
  'Bolt',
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
  'Bolt',
  '안티그래비티(Antigravity)',
  'Stitch',
  'Firebase',
  'Vercel',
  'Netlify',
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
      avatarUrl: '/assets/aistudio/lead_builder_avatar.webp',
    },
    {
      roleKo: '주니어 빌더',
      roleEn: 'Junior Builder',
      description: '수석 빌더 옆에서 함께 만들고 고쳐 나가는 든든한 동료',
      avatarUrl: '/assets/aistudio/junior_builder_avatar.webp',
    },
  ],
} as const;

/**
 * 프로젝트 소개, 상태, 제작 시작일, 활용 도구, 확인된 링크, 스크린샷을 관리하는 기본 목록입니다.
 * - 시작일(startedAt)은 확인된 날짜만 기재하며, 최근 수정일(updatedAt)은 확인 전까지 빈 문자열('')로 둡니다.
 * - link는 외부 공개 안전성과 접근 권한이 확인된 경우에만 입력합니다.
 * - 제작 시작일 최근 순(2026.12.03 → 11.29 → 11.24 → 11.21 → ... → 10.06)으로 정렬되어 표시됩니다.
 */
export const INITIAL_PROJECTS: ManagedProject[] = [
  {
    id: 'sol-daye-study',
    number: 'S-01',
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
    linkNote: '실사용 중이라 배포 주소는 비공개입니다',
    startedAt: '2026.10.06',
    updatedAt: '',
    safetyOrCheckNote:
      '전시관 공개 · 배포 주소만 실사용 중으로 비공개 (/apps 전용 열람)',
    screenshots: [
      {
        id: 'sol-daye-home',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.30.25_3269fb91.webp',
        label: '메인 홈',
        caption: '솔 & 다예 공부통장 메인 홈 — 솔이 · 다예 · 부모 관제 대시보드 진입 화면',
        layout: 'card',
      },
      {
        id: 'sol-study-screen',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.27.12_216ffd88.webp',
        label: '솔이 통장',
        caption: '솔이의 공부 통장 — 응원 한마디, 레벨·잔액, 일일 체크리스트, 월간 학습 달력 (스크롤 가능)',
        layout: 'tall-mobile',
      },
      {
        id: 'daye-study-screen',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.28.49_ec38d043.webp',
        label: '다예 통장',
        caption: '다예의 공부 통장 — 맞춤형 체크리스트, 기분 이모지 메모, 월간 학습 달력 (스크롤 가능)',
        layout: 'tall-mobile',
      },
      {
        id: 'parent-dashboard',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.25.38_24ea7443.webp',
        label: '부모 관제',
        caption: '부모 전용 대시보드 — 두 아이 누적 현황, 미디어 차감, AI 7일 습관 리포트, 응원 보내기 (스크롤 가능)',
        layout: 'tall-mobile',
      },
      {
        id: 'monthly-praise',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.30.02_adf576e1.webp',
        label: '칭찬 리포트',
        caption: '월간 칭찬 리포트 — 공부한 날, 독서 완독, 메인 공부 완주 및 총 획득 시간 요약',
        layout: 'card',
      },
      {
        id: 'level-system',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.29.45_38076b4f.webp',
        label: '레벨 시스템',
        caption: '레벨업 시스템 안내 — 1,000포인트마다 레벨업 및 5단계 캐릭터 진화표',
        layout: 'card',
      },
      {
        id: 'study-rules',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.29.18_9a7cc6cd.webp',
        label: '공부 규칙',
        caption: '공부통장 규칙표 — 매일 미션 포인트와 주말·공휴일 50% · 5일 연속 +180분 보너스 안내',
        layout: 'card',
      },
    ],
  },
  {
    id: 'zami-research',
    number: 'S-02',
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
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.40.57_167caa1b.webp',
        label: '전체 목차 · 총람',
        caption:
          '자미웅략(紫微雄略) 종합 전략 총람 — 제1~7장 목차 및 오늘·미래 운세 마스터플랜',
        layout: 'card',
      },
      {
        id: 'zami-manifesto',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.42.08_38cae170.webp',
        label: '브랜드 선언문',
        caption:
          'ZAMI Research 공식 브랜드 소개 및 기술 선언문 — "Evidence before Interpretation" 3계층 분리 원칙',
        layout: 'card',
      },
      {
        id: 'zami-engines',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.42.47_8cd93207.webp',
        label: '17대 계산 엔진',
        caption:
          '17개 독립 계산 엔진 및 3대 핵심 분석 영역 — 사주·자미 입체 포국, 80~100P 백서, 인물 1,000+ DB',
        layout: 'card',
      },
      {
        id: 'zami-full-dossier',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.43.46_1e4a941d.webp',
        label: '평생 명운 대백과',
        caption:
          'Google 님 평생 명운 대백과 전체 스크롤 — 서문, 제1~7장, 인물도서관 TOP 5 및 평행 궤적 대조 (스크롤 가능)',
        layout: 'tall-desktop',
      },
      {
        id: 'zami-logo',
        dataUrl: '/assets/aistudio/zami_woongryak_logo2_87775af2.webp',
        label: '브랜드 심볼',
        caption: '자미웅략(ZAMI Research) 공식 심볼 로고 — 제왕의 별과 천문 나침반 엠블럼',
        layout: 'card',
      },
    ],
  },
  {
    id: 'omona-routine',
    number: 'J-01',
    name: '오모나! – 갓생 루틴 인증',
    category: 'LIFESTYLE · ROUTINE',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '루틴 타이머 · 인증 웹 앱',
    status: '라이브 배포 중 · Bolt 퍼블리시',
    theme: 'zami',
    publishPlatform: 'Bolt',
    aiStudioAccount: 'sorian738@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: 'sorian738@gmail.com',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · AI Studio(sorian738@gmail.com) 구상 및 Bolt(sorian738@gmail.com) 퍼블리시 (https://godsaeng-routine-web-xxuc.bolt.host/) · 운동 8종·공부 7종 루틴 타이머, 인증 피드·리액션, 연속 달성(스트릭)·휴식 방패·6종 뱃지 보관함, 주간 리포트 및 PWA 설치 지원',
    isPublished: true,
    visualLabel: 'OMONA! ROUTINE',
    visualCaption: '운동·공부 타이머 · 갓생 루틴 인증',
    summary:
      '운동과 공부 루틴 시간을 타이머로 측정하고, 완료 즉시 피드에 인증해 연속 달성 기록과 뱃지·주간 리포트를 쌓아가는 주니어 빌더의 루틴 인증 웹 앱입니다.',
    purpose:
      '혼자 다짐만 하다 멈추기 쉬운 운동·공부 습관을 실시간 스톱워치 기록과 인증 피드, 스트릭·휴식 방패·뱃지 보상 시스템으로 재미있게 꾸준히 이어가기 위해 만들었습니다.',
    highlights: [
      '운동 8종(헬스·러닝·홈트레이닝·요가·사이클·수영·등산·복싱) 및 공부 7종(코딩·독서·외국어·자격증·글쓰기·강의 수강·문제 풀이) 카테고리별 실시간 루틴 타이머',
      '타이머 측정 후 일시정지·완료 및 원터치 "인증하러 가기" 흐름과 오모나! 소셜 피드·리액션 공유',
      '연속 달성 일수(스트릭), 스트릭 보호용 휴식 방패, 6종 도전 뱃지 보관함, 주간 리포트 및 PWA 홈 화면 설치 지원',
    ],
    tags: ['갓생루틴', '루틴타이머', '인증피드', '주니어빌더'],
    tools: ['AI Studio', 'Bolt'],
    link: 'https://godsaeng-routine-web-xxuc.bolt.host/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 4장 보기)',
    startedAt: '2026.10.24',
    updatedAt: '',
    safetyOrCheckNote:
      'Bolt 라이브 주소 및 크롭 편집된 모바일 스크린샷 4장 연결 완료 · sorian738@gmail.com 계정 비공개 /apps 격리',
    screenshots: [
      {
        id: 'omona-study',
        dataUrl: '/assets/aistudio/omona_study_clean.webp',
        label: '공부 타이머 · 인증',
        caption:
          '공부 루틴 타이머 화면 — 코딩·독서·외국어 등 7개 세부 종목 선택, 실시간 스톱워치 및 인증하러 가기 버튼',
        layout: 'tall-mobile',
      },
      {
        id: 'omona-profile',
        dataUrl: '/assets/aistudio/omona_profile_clean.webp',
        label: '프로필 · 뱃지',
        caption:
          '프로필 및 뱃지 보관함 — 연속 달성 스트릭, 휴식 방패, 총 인증·총 시간·리액션 통계, 6종 뱃지 및 주간 리포트',
        layout: 'tall-mobile',
      },
      {
        id: 'omona-workout',
        dataUrl: '/assets/aistudio/omona_workout_clean.webp',
        label: '운동 타이머',
        caption:
          '운동 루틴 타이머 화면 — 헬스·러닝·홈트레이닝·요가 등 8개 운동 카테고리별 측정 인터페이스',
        layout: 'tall-mobile',
      },
      {
        id: 'omona-feed',
        dataUrl: '/assets/aistudio/omona_feed_clean.webp',
        label: '오모나! 피드',
        caption:
          '오모나! 인증 피드 — 타이머에서 기록한 루틴을 인증글로 올리고 함께 확인하는 피드 화면',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'my-score-snu',
    number: 'J-02',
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
        dataUrl: '/assets/aistudio/snu_score_home_clean.webp',
        label: '메인 홈',
        caption:
          '내점수면 메인 홈 — 유치원생·초등학생·중학생·고등학생(수능/모의고사형) 대상군 선택 및 앱 설치·다크모드 지원',
        layout: 'tall-mobile',
      },
      {
        id: 'snu-score-quiz',
        dataUrl: '/assets/aistudio/snu_score_quiz_clean.webp',
        label: '진단 테스트',
        caption:
          '고등학생 사회 진단 테스트 화면 — 난이도·단원 개념 태그와 4지선다 문제 풀이 인터페이스',
        layout: 'tall-mobile',
      },
      {
        id: 'snu-score-daily',
        dataUrl: '/assets/aistudio/snu_score_daily_clean.webp',
        label: '데일리 챌린지',
        caption:
          '오늘의 데일리 3문제 루틴 — 연령 맞춤형 하루 3문제로 꾸준히 도전하는 미니 챌린지 모달',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'price-tracker',
    number: 'S-03',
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
      'paris11741@gmail.com 계정으로 AI Studio에서 퍼블리쉬 · 비공개 운영 주소: https://dayemall.ai.studio/ · 다담몰 직배송·쇼핑몰 3사 실결제 단가 및 120일 최저가 비교 트래커',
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
    linkNote: '실사용 중이라 배포 주소는 비공개입니다',
    startedAt: '2026.10.28',
    updatedAt: '',
    safetyOrCheckNote:
      '전시관 공개 · 배포 주소만 비공개 운영 (/apps 전용 열람) · paris11741 AI Studio 비공개 격리',
    screenshots: [
      {
        id: 'price-tracker-beverage',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.34.13_e30256fc.webp',
        label: '음료·공산품 비교',
        caption:
          '음료·공산품 단가 비교 — 쿠팡·네이버·에누리 실결제금액, 캔당 단가 및 120일 최저가 배지',
        layout: 'card',
      },
      {
        id: 'price-tracker-direct',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.32.09_7df20ddb.webp',
        label: '다담 직배송 목록',
        caption:
          '다담몰 직배송 식자재 전용 목록 — 29종 품목 검색, 카테고리 필터 및 120일 최저가 마크 (스크롤 가능)',
        layout: 'tall-desktop',
      },
      {
        id: 'price-tracker-guide',
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.33.27_b65413cc.webp',
        label: '1분 실무 가이드',
        caption:
          '1분 실무 사용 가이드 — 직링크 고정, 1박스 실결제금액 확인 및 말로 등록 AI 자동 기록 안내',
        layout: 'card',
      },
    ],
  },
  {
    id: 'k-pyramid',
    number: 'J-03',
    name: '지식의 피라미드 (Pyramid of Knowledge)',
    category: 'EDU · QUIZ',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '상식 테스트 웹 앱',
    status: '라이브 배포 중 · 주니어 빌더 제작',
    theme: 'edu',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'sorian738@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · sorian738@gmail.com 계정으로 AI Studio에서 제작·퍼블리시 (Cloud Run: https://k-pyramid-623277293720.asia-south1.run.app/) · 4단계 피라미드 · 15초 타이머 · 중복 절대 차단(No-Repeat Engine) 상식 테스트 웹 앱',
    isPublished: true,
    visualLabel: 'PYRAMID OF KNOWLEDGE',
    visualCaption: '단계별 상식 테스트 · 지식의 탑',
    summary:
      '다양한 분야의 상식 문제를 풀며 기초부터 심화까지 단계별로 지식의 탑을 쌓아가는 상식 퀴즈·테스트 웹 앱입니다.',
    purpose:
      '가볍게 상식 실력을 테스트하고 싶은 사용자부터 단계별 퀴즈로 새로운 지식을 쌓거나 친구·지인과 상식 점수 및 도달 단계를 비교하며 즐기기 위해 만들었습니다.',
    highlights: [
      '피라미드형 단계 진행: 초급·중급·고급 단계별 퀴즈와 15초 타이머, 중복 절대 차단 엔진으로 성취감 중심 구성',
      '상식 테스트 마스터: 언어/맞춤법·역사/문화·사회/법률 문제 풀이와 오늘의 상식 팁, 오답 노트·북마크 지원',
      '웹 기반 즉시 실행: 별도 설치 없이 모바일과 PC 브라우저에서 바로 접속해 플레이 가능',
    ],
    tags: ['상식테스트', '퀴즈웹앱', '단계별학습', '지식의피라미드'],
    tools: ['AI Studio', 'Gemini', 'React', 'Tailwind CSS'],
    link: 'https://k-pyramid-623277293720.asia-south1.run.app/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 4장 보기)',
    startedAt: '2026.11.04',
    updatedAt: '',
    safetyOrCheckNote:
      'AI Studio 라이브 주소 및 크롭 편집된 모바일 스크린샷 4장 연결 완료 · sorian738@gmail.com 계정 비공개 /apps 격리',
    screenshots: [
      {
        id: 'k-pyramid-home',
        dataUrl: '/assets/aistudio/k_pyramid_home_clean.webp',
        label: '메인 홈',
        caption:
          '지식의 피라미드 메인 홈 — 실시간 성적 백분위, 오늘의 상식 팁, 초급·중급·고급 난이도 선택 및 15초 타이머',
        layout: 'tall-mobile',
      },
      {
        id: 'k-pyramid-beginner',
        dataUrl: '/assets/aistudio/k_pyramid_beginner_clean.webp',
        label: '초급 · 언어/맞춤법',
        caption:
          '초급 단계 퀴즈 화면 — 언어/맞춤법 문항, 15초 카운트다운 게이지 및 연속 정답 표시',
        layout: 'tall-mobile',
      },
      {
        id: 'k-pyramid-intermediate',
        dataUrl: '/assets/aistudio/k_pyramid_intermediate_clean.webp',
        label: '중급 · 역사/문화',
        caption:
          '중급 단계 퀴즈 화면 — 한국사·문화유산 상식 문제 풀이 및 북마크 기능',
        layout: 'tall-mobile',
      },
      {
        id: 'k-pyramid-advanced',
        dataUrl: '/assets/aistudio/k_pyramid_advanced_clean.webp',
        label: '고급 · 사회/법률',
        caption:
          '고급 단계 퀴즈 화면 — 사회·법률 심화 상식 문항 및 4지선다 테스트 인터페이스',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'pdf-to-jpg',
    number: 'S-04',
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
        dataUrl: '/assets/aistudio/Screenshot_2026-11-24_at_16.39.13_b5c366a3.webp',
        label: '메인 변환 창',
        caption:
          'PDF to JPG 메인 화면 — 드래그 앤 드롭, 각 PDF와 같은 폴더 저장 옵션 및 우클릭 즉시 변환 지원',
        layout: 'card',
      },
    ],
  },
  {
    id: 'wrong-way',
    number: 'J-04',
    name: 'WRONG WAY – 반대로 게임',
    category: 'GAME · REACTION',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '두뇌 반응 웹 게임',
    status: '라이브 배포 중 · Netlify 퍼블리시',
    theme: 'edu',
    publishPlatform: 'Netlify',
    aiStudioAccount: '',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: 'sorian738@gmail.com',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · GPT(sorian738@gmail.com) 활용 · Netlify 배포 (https://roaring-sherbet-179896.netlify.app/) · 일반모드(상하좌우 4방향 · 1.8초) & 하드모드(대각선 포함 8방향 · 1.2초) · 색깔 반대 버튼 모드 지원',
    isPublished: true,
    visualLabel: 'WRONG WAY',
    visualCaption: '반대 방향·반대 색 · 두뇌 반응 게임',
    summary:
      '화면에 나타나는 화살표 방향이나 색깔을 확인하고, 그 정반대 방향·반대 색 버튼을 제한시간 내에 빠르게 누르는 주니어 빌더의 두뇌 반응 웹 게임입니다.',
    purpose:
      '화살표가 가리키는 방향 그대로 누르면 틀리고 반드시 정반대 방향(↑↔↓, ←↔→, 대각선 ↖↔↘, ↗↔↙)을 눌러야 하는 규칙으로, 일반 모드(4방향·1.8초)와 하드 모드(8방향·1.2초)를 통해 빠른 판단력과 반응 속도를 기르기 위해 만들었습니다.',
    highlights: [
      '반대로 화살표 모드: 화면 중앙 화살표의 정반대 방향(상하좌우 4방향 및 대각선 8방향)을 제한시간 내 빠르게 선택',
      '일반 모드(4방향 · 1.8초)와 하드 모드(8방향 · 1.2초), 화면 색의 반대 색을 누르는 색깔 버튼 모드 제공',
      '점수·콤보·배수 시스템(5콤보 보너스), 최고 점수/오늘의 도전 기기 저장 및 효과음 On/Off 지원',
    ],
    tags: ['두뇌반응게임', '반대로게임', '주니어빌더', 'Netlify'],
    tools: ['GPT', 'Netlify'],
    link: 'https://roaring-sherbet-179896.netlify.app/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 3장 보기)',
    startedAt: '2026.11.20',
    updatedAt: '',
    safetyOrCheckNote:
      'Netlify 라이브 주소 및 크롭 편집된 모바일 스크린샷 3장 연결 완료 · sorian738@gmail.com 계정 비공개 /apps 격리',
    screenshots: [
      {
        id: 'wrong-way-home',
        dataUrl: '/assets/aistudio/wrong_way_home_clean.webp',
        label: '메인 홈 · 내 기록',
        caption:
          'WRONG WAY – 반대로 게임 메인 홈 — 반대로/색깔 버튼 모드 선택 및 최고 점수·플레이 횟수·오늘의 도전 기록',
        layout: 'tall-mobile',
      },
      {
        id: 'wrong-way-arrow',
        dataUrl: '/assets/aistudio/wrong_way_arrow_clean.webp',
        label: '반대로 · 8방향 하드',
        caption:
          '하드모드 화살표 플레이 화면 — 대각선 포함 8방향 반대 방향 버튼, 콤보·배수 및 제한시간 게이지',
        layout: 'tall-mobile',
      },
      {
        id: 'wrong-way-color',
        dataUrl: '/assets/aistudio/wrong_way_color_clean.webp',
        label: '색깔 버튼 · 하드',
        caption:
          '색깔 버튼 하드모드 화면 — 중앙에 제시된 색깔의 반대 색 버튼을 빠르게 선택하는 두뇌 반응 테스트',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'mini-motorways',
    number: 'J-05',
    name: '미니 모터웨이즈',
    category: 'GAME · SIMULATION',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '도시 교통망 시뮬레이션 게임',
    status: '라이브 배포 중 · Bolt 퍼블리시',
    theme: 'study',
    publishPlatform: 'Bolt',
    aiStudioAccount: '',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: 'sorian738@gmail.com',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · Bolt(sorian738@gmail.com) 퍼블리시 (https://mini-motorways-web-a-jvk0.bolt.host/) · 도로·다리·로터리·고속도로·신호등·삭제 도구, 주간 보급품 선택, 야간 모드·배속·효과음·터치 줌 지원',
    isPublished: true,
    visualLabel: 'MINI MOTORWAYS',
    visualCaption: '도시 교통망 설계 · 두뇌 시뮬레이션',
    summary:
      '같은 색상의 집과 건물을 도로로 이어 도시 교통망을 설계하고, 차가 막히기 전에 더 많은 사람을 목적지로 운송하는 주니어 빌더의 두뇌 시뮬레이션 게임입니다.',
    purpose:
      '도로·다리·로터리·고속도로·신호등을 적재적소에 배치하고 매주 주간 보급품을 선택하며, 도시 교통 흐름과 병목 해소 전략을 직접 실험해 보기 위해 만들었습니다.',
    highlights: [
      '6가지 교통 설계 도구: 터치 드래그 도로, 강을 건너는 다리, 로터리, 직통 고속도로, 신호등, 철거 자원 회수 지원',
      '매주 주간 보급품 선택(로터리 +1 & 도로 +10 / 도로 +20 등)으로 도시 교통망 확장',
      '야간 모드, 효과음·배속 조절, 최고 운송 기록 저장 및 두 손가락 확대·축소 터치 조작 지원',
    ],
    tags: ['두뇌시뮬레이션', '미니모터웨이즈', '주니어빌더', 'Bolt'],
    tools: ['Bolt'],
    link: 'https://mini-motorways-web-a-jvk0.bolt.host/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 3장 보기)',
    startedAt: '2026.11.21',
    updatedAt: '',
    safetyOrCheckNote:
      'Bolt 라이브 주소 및 크롭 편집된 모바일 스크린샷 3장 연결 완료 · sorian738@gmail.com 계정 비공개 /apps 격리',
    screenshots: [
      {
        id: 'mini-motorways-play',
        dataUrl: '/assets/aistudio/mini_motorways_play_clean.webp',
        label: '도시 교통 설계',
        caption:
          '미니 모터웨이즈 플레이 화면 — 같은 색 집·건물 도로 연결, 강 다리 건설 및 하단 6종 설계 도구 바',
        layout: 'tall-mobile',
      },
      {
        id: 'mini-motorways-home',
        dataUrl: '/assets/aistudio/mini_motorways_home_clean.webp',
        label: '게임 안내 · 시작',
        caption:
          '미니 모터웨이즈 시작 화면 — 도로·다리·로터리·신호등·고속도로·삭제 규칙 안내 및 최고 기록 표시',
        layout: 'tall-mobile',
      },
      {
        id: 'mini-motorways-weekly',
        dataUrl: '/assets/aistudio/mini_motorways_weekly_clean.webp',
        label: '주간 보급품 선택',
        caption:
          '1주차 완료 보상 선택 화면 — 로터리 +1 & 도로 +10 또는 도로 +20 중 전략 선택',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'family-maker-book',
    number: 'S-05',
    name: '온가족 메이커북 (Family Maker Book)',
    category: 'ARCHIVE · PORTFOLIO',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '가족 포트폴리오 웹 앱',
    status: '실제 운영 중 · Vercel 자동 배포',
    theme: 'family',
    publishPlatform: 'Vercel',
    aiStudioAccount: 'parksuna278@gmail.com',
    githubAccount: 'jjong1982@gmail.com',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: 'parksuna278@gmail.com',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: 'family-maker-book',
    vercelProject: 'family-maker-book',
    firebaseProjectId: 'ai-studio-applet-webapp-e8181',
    architectureNote:
      'AI Studio · Firebase 계정: parksuna278@gmail.com · GitHub · Vercel 계정: jjong1982@gmail.com (family-maker-book) · Firebase 프로젝트: ai-studio-applet-webapp-e8181 · 공개 전시관(/showcase)과 비공개 통합 관리 콘솔(/apps) 분리 동기화',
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
    link: 'https://family-maker-book.vercel.app/',
    linkNote: '라이브 서비스 접속 가능',
    startedAt: '2026.11.24',
    updatedAt: '2026.11.29',
    safetyOrCheckNote:
      'Vercel 배포(family-maker-book.vercel.app) 완료 · Firebase Auth 승인 도메인 등록 확인 필요',
    screenshots: [
      {
        id: 'family-maker-book-cover',
        dataUrl: '/assets/aistudio/image_4d69f092.webp',
        label: '메인 아카이브',
        caption:
          '온가족 메이커북 (Family Maker Book) — 히어로 아카이브 및 등록 도구 목록 화면',
        layout: 'card',
      },
    ],
  },
  {
    id: 'jinan-fresh',
    number: 'S-06',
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
        dataUrl: '/assets/aistudio/_____2026-11-29_221255_17533cb8.webp',
        label: '메인 홈 · 회사소개',
        caption:
          '진안프레쉬유통 메인 홈 — 전북특별자치도 진안군 부귀면 산지 전경 및 법인 개요·회사소개',
        layout: 'card',
      },
      {
        id: 'jinan-fresh-business',
        dataUrl: '/assets/aistudio/_____2026-11-29_221347_41d882b6.webp',
        label: '4대 사업영역',
        caption:
          '진안프레쉬유통 사업영역 — 농작물 재배·생산, 유통·가공·판매, 식자재 공급, 물류·보관 관리 4대 핵심 기능',
        layout: 'card',
      },
    ],
  },
  {
    id: 'filter-note',
    number: 'S-07',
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
        dataUrl: '/assets/aistudio/_____2026-11-29_205149_45fe74ad.webp',
        label: '메인 안내 화면',
        caption:
          '필터노트 메인 화면 — 다지점 정수기 1~4단계 필터 경과 추적, 10~12개월 발주 계산기 및 기본 등록 지원 지점 안내',
        layout: 'card',
      },
    ],
  },
  {
    id: 'flash-edge',
    number: 'J-06',
    name: '플래시 엣지 (FLASH EDGE)',
    category: 'GAME · CYBERPUNK',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '네온 사이버펑크 리듬 & 액션 슬래시 아케이드',
    status: '라이브 배포 중 · AI Studio 퍼블리시',
    theme: 'zami',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'kimhagyeong2@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · kimhagyeong2@gmail.com 계정으로 AI Studio에서 제작·퍼블리시 (https://flashedge.ai.studio/) · 3개 세계(NEON CITY / THUNDER VOLT / CRIMSON CORE) & 전용 BGM·사운드 변조, 30~60콤보 속도 가속 & 오버드라이브 피버(2배), 트윈·차지 쉴드·러시·지그재그 볼트·페이즈 블링크·커브 스핀 노트 & 장애물 도감, 칼 스킨 15종, 발전과제 70종 + 일일 랜덤 챌린지 3종, 7일 순환 보상, 1/3/5연뽑 럭키 박스(3,000보석 잭팟), 오디오 싱크(-50~+50ms)·터치 감도(0.80x~1.30x) 조절, 기록 복사 & PWA 전체 화면 지원',
    isPublished: true,
    visualLabel: 'FLASH EDGE',
    visualCaption: '3개 세계 · 칼 스킨 15종 · 오버드라이브 피버',
    summary:
      '사방에서 날아오는 에너지 노트를 리듬에 맞춰 베어내는 초고속 네온 사이버펑크 아케이드 액션 게임입니다. 스마트폰에서는 직관적인 스와이프와 터치로, PC에서는 방향키·WASD와 스페이스바로 쾌감 넘치는 슬래시 액션을 즐길 수 있습니다.',
    purpose:
      '노란색 퍼펙트 링 정밀 타격(PERFECT)·극적 방어(CLUTCH)·오버드라이브 피버(2배)의 짜릿한 손맛과 함께, 1~3세계 퀘스트 해금·전용 BGM·장애물 패턴 공략·칼 스킨 15종·발전과제 70종·1/3/5연뽑 럭키 박스까지 모바일과 PC 모두에서 깊이 있게 즐길 수 있도록 주니어 빌더가 확장·고도화했습니다.',
    highlights: [
      '타격감 & 피버: 퍼펙트 링 정밀 타격(PERFECT)·극적 방어(CLUTCH), 30~60콤보 실시간 속도 가속, 게이지 충전 시 점수 2배 오버드라이브 피버 타임',
      '3개의 세계 & 퀘스트 해금: NEON CITY(기본), THUNDER VOLT(10판·20콤보·과제 5개), CRIMSON CORE(15판·30콤보·과제 8개)와 세계별 전용 BGM·사운드·별/트로피 기록',
      '다채로운 노트 & 장애물 도감: 기본·트윈(2콤보)·차지 쉴드·러시·위험 장애물과 지그재그 볼트(2세계), 페이즈 블링크·커브 스핀(3세계) 패턴 및 장애물 도감 제공',
      '풍성한 수집·보상: 세계별 칼 스킨 15종, 난이도별 발전과제 70종 + 매일 자정 오늘의 랜덤 챌린지 3종, 7일 순환 일일 보상, 1/3/5연뽑 럭키 박스(천장 & 3,000보석 잭팟)',
      '모바일 최적화 & 편의: 오디오 싱크(-50~+50ms)·감도(0.80x~1.30x) 미세 조절, 진동 햅틱·볼륨·자동 저장, 리절트 카드 [기록 복사] 공유 및 PWA 전체 화면 플레이',
    ],
    tags: ['사이버펑크액션', '리듬슬래시', '3개세계', 'PWA게임', '주니어빌더'],
    tools: ['AI Studio', 'Gemini', 'React', 'Tailwind CSS'],
    link: 'https://flashedge.ai.studio/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 5장 보기)',
    startedAt: '2026.12.03',
    updatedAt: '2026.12.05',
    safetyOrCheckNote:
      'AI Studio 라이브 주소(flashedge.ai.studio) 및 최신 3세계·15스킨·5연뽑 스크린샷 5장 업데이트 완료 · kimhagyeong2@gmail.com 계정 비공개 /apps 격리',
    screenshots: [
      {
        id: 'flash-edge-home',
        dataUrl: '/assets/aistudio/flash_edge_v2_home.webp',
        label: '메인 홈 · PLAY',
        caption:
          '플래시 엣지 메인 홈 — 세계(NEON CITY)·블레이드(BASIC CYAN) 선택, PLAY 및 일일 보상·발전과제·럭키 박스·칼 스킨·세계 선택·튜토리얼',
        layout: 'tall-mobile',
      },
      {
        id: 'flash-edge-play',
        dataUrl: '/assets/aistudio/flash_edge_v2_play.webp',
        label: '실전 전투 · 피버',
        caption:
          'NEON CITY 실전 플레이 — 중앙 코어를 향해 날아오는 네온 노트를 퍼펙트 링에 맞춰 베는 고속 슬래시 & 오버드라이브 게이지',
        layout: 'tall-mobile',
      },
      {
        id: 'flash-edge-worlds',
        dataUrl: '/assets/aistudio/flash_edge_v2_worlds.webp',
        label: '3개 세계 · 기록',
        caption:
          '세계 선택 & 기록 보드 — 1세계 네온 시티, 2세계 썬더 볼트, 3세계 크림슨 코어 클리어 별·트로피 및 최고 점수·최대 콤보',
        layout: 'tall-mobile',
      },
      {
        id: 'flash-edge-blades',
        dataUrl: '/assets/aistudio/flash_edge_v2_blades.webp',
        label: '칼 스킨 15종',
        caption:
          '칼 스킨 상점(BLADES) — 1~3세계별 전용 칼 스킨 15종(보유 15/15종) 필터·정렬 및 고유 잔상·타격 스파크 선택',
        layout: 'tall-mobile',
      },
      {
        id: 'flash-edge-luckybox',
        dataUrl: '/assets/aistudio/flash_edge_v2_luckybox.webp',
        label: '1/3/5연뽑 럭키박스',
        caption:
          '럭키 박스(LUCKY BOX) — 1개/3개/5개 한 번에 뽑기(상위 확정), 15회 누적 무료 박스 게이지 및 3,000보석 대박 확률',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'pos-remote-touch',
    number: 'S-08',
    name: 'POS Remote Touch',
    category: 'REMOTE · POS CONTROL',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '모바일 매장 포스·PC 원격 제어 웹 앱',
    status: '비공개 실사용 중 · AI Studio 퍼블리시',
    theme: 'edu',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'yoon19980903@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: 'yoon19980903@gmail.com',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '수석 빌더 제작 · yoon19980903@gmail.com 계정으로 AI Studio 퍼블리시 & Firebase 인증 연동 · 비공개 운영 주소: https://remoteviewer.ai.studio/ · Google 로그인 후 허용 이메일(ALLOWED_EMAIL) 1개만 접속 허용, WebSocket 중계 서버 연결 및 가상 카페 포스 데모 모드, 0.0~1.0 정규화 가상 트랙패드·직접 터치 전환, 핀치 줌 뷰어 구현',
    isPublished: true,
    visualLabel: 'POS REMOTE TOUCH',
    visualCaption: '가상 트랙패드 · 핀치 줌 · 관리자 전용 원격 제어',
    summary:
      '매장 밖에 있을 때도 별도 프로그램 설치 없이 스마트폰 브라우저만으로 매장 포스기(PC)나 개인 PC 화면을 실시간으로 확인하고, 가상 트랙패드와 핀치 줌으로 마우스 클릭·결제·마감까지 바로 조작할 수 있는 모바일 원격 제어 웹앱입니다.',
    purpose:
      '급하게 매장 포스기(PC)를 확인하거나 결제·취소·마감 처리를 해야 할 때, 작은 포스기 버튼도 스마트폰에서 손가락 가림 없이 노트북 터치패드처럼 정밀하게 조작하고 허용된 관리자 계정만 안전하게 접속할 수 있도록 수석 빌더가 만들었습니다.',
    highlights: [
      '모바일 맞춤 가상 트랙패드: 감도 조절과 짧은 터치(좌클릭)·길게 누르기(우클릭)·두 손가락 스크롤, 정규화 트랙패드/직접 터치 모드 전환 지원',
      '원본 비율 & 핀치 줌 뷰어: 1280×720 등 포스기 해상도 비율을 유지한 채 두 손가락 핀치 줌으로 원하는 결제·메뉴 버튼만 확대해 정밀 조작',
      '철저한 관리자 전용 접근 제한: Firebase Google 로그인 후 사전 허용된 이메일(ALLOWED_EMAIL) 1개만 허용하며 미등록 계정 및 만료 세션을 즉시 차단',
      '간편한 연결 & 데모 모드: WebSocket 중계 서버 주소 입력으로 즉시 PC 연동 가능하며, 연결 전에도 가상 카페 포스 화면으로 전체 기능 체험 가능',
    ],
    tags: ['원격제어', '매장포스기', '가상트랙패드', '핀치줌', 'Firebase'],
    tools: ['AI Studio', 'Gemini', 'Firebase'],
    link: 'https://remoteviewer.ai.studio/',
    linkNote: '실사용 중이라 배포 주소는 비공개입니다',
    startedAt: '2026.12.08',
    updatedAt: '',
    safetyOrCheckNote:
      '전시관 공개 · 배포 주소만 비공개 운영 (/apps 전용 열람) · yoon19980903@gmail.com AI Studio · Firebase 비공개 격리',
    screenshots: [
      {
        id: 'pos-remote-viewer',
        dataUrl: '/assets/aistudio/pos_remote_viewer.webp',
        label: '원격 포스 · 트랙패드',
        caption:
          '실시간 포스 원격 제어 화면 — 1280×720 카페 포스 뷰어(핀치 줌)와 하단 가상 트랙패드·좌/우클릭·감도 조절',
        layout: 'card',
      },
      {
        id: 'pos-remote-login',
        dataUrl: '/assets/aistudio/pos_remote_login.webp',
        label: '보안 로그인 · 데모',
        caption:
          '관리자 보안 진입 화면 — ALLOWED_EMAIL Google 로그인 검증 및 PC 연결 전 데모·미등록 계정·세션 만료 테스트',
        layout: 'card',
      },
    ],
  },
  {
    id: 'quota-relay',
    number: 'S-09',
    name: 'QuotaRelay (팀 공용 AI 계정 관리)',
    category: 'TEAM OPS · QUOTA RELAY',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: '팀 공용 AI 코딩 계정 실시간 협업 대시보드',
    status: '비공개 실사용 중 · AI Studio 퍼블리시',
    theme: 'zami',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'parksuna278@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: 'parksuna278@gmail.com',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '수석 디자이너(수석 빌더) 제작 · parksuna278@gmail.com 계정으로 AI Studio 퍼블리시 & Firebase 연동 · 비공개 운영 주소: https://quotarelay.ai.studio/ · Google Antigravity(7일 롤링) · OpenAI Codex(30일 롤링) 75개 공용 계정 실시간 현황·초기화 카운트다운·2FA 인증폰 담당자 관리 · Firestore /workspaces/{wsId}/accounts/{accId} 기반 멤버 전용 보안 규칙 및 onSnapshot 실시간 동기화',
    isPublished: true,
    visualLabel: 'QUOTA RELAY',
    visualCaption: 'Antigravity · Codex 75계정 · 2FA 담당자 실시간 동기화',
    summary:
      '팀 공용 AI 코딩 계정(Antigravity · Codex)의 남은 토큰, 초기화 타이머, 2단계 인증 휴대폰 담당자를 한눈에 보고 겹치지 않게 돌려쓰는 실시간 협업 대시보드입니다.',
    purpose:
      '팀에서 공용으로 사용하는 Google Antigravity(7일 초기화)와 OpenAI Codex(30일 초기화) 75개 계정의 사용 가능 여부, 초기화 대기 카운트다운, 2단계 인증 핸드폰 담당자를 한 화면에 모아 충돌 없이 효율적으로 공유하기 위해 수석 디자이너(수석 빌더)가 제작했습니다.',
    highlights: [
      '한눈에 현황 파악: 75개 공용 계정별로 현재 사용 가능 · 누가 사용 중 · 초기화 대기(실시간 카운트다운) 상태를 바로 확인',
      '2단계 인증(2FA) 번호 확인: 각 계정에 연결된 010 인증 핸드폰 번호, 복구 이메일, 특이사항 메모를 표시하고 클릭 한 번으로 복사',
      '스마트 계정 추천: 인증이 완료된 사용 가능 계정과 한 서비스만 쓴 계정의 다른 서비스를 교차 우선 추천해 재사용 효율 극대화',
      '원클릭 점유 · 반납 & 시간 보정: 사용할 때 [시작]으로 이름을 남기고 완료 시 [반납] 또는 [소진]으로 7일·30일 초기화 타이머 가동(남은 시간 수동 보정 지원)',
      '실시간 팀 동기화 & 보안: Firebase Firestore onSnapshot 기반 브라우저 간 오차 없는 카운트다운 동기화 및 허용된 워크스페이스 멤버 접근 제한',
    ],
    tags: ['AI계정관리', '팀협업대시보드', '초기화타이머', '실시간동기화', 'Firebase'],
    tools: ['AI Studio', 'Gemini', 'Firebase'],
    link: 'https://quotarelay.ai.studio/',
    linkNote: '실사용 중이라 배포 주소는 비공개입니다',
    startedAt: '2026.12.09',
    updatedAt: '',
    safetyOrCheckNote:
      '전시관 공개 · 배포 주소만 비공개 운영 (/apps 전용 열람) · 스샷 내 이메일·연락처 개인정보 블러 처리 · parksuna278 AI Studio · Firebase 비공개 격리',
    screenshots: [
      {
        id: 'quota-relay-dashboard',
        dataUrl: '/assets/aistudio/quota_relay_dashboard.webp',
        label: '대시보드 · 75개 현황',
        caption:
          'QuotaRelay 메인 대시보드 — 75개 공용 계정별 사용 가능·대기 상태, 스마트 교차 추천 및 7일/30일 타이머 원클릭 제어 (개인정보 블러 처리)',
        layout: 'card',
      },
      {
        id: 'quota-relay-timeline',
        dataUrl: '/assets/aistudio/quota_relay_timeline.webp',
        label: '초기화 타임라인',
        caption:
          '토큰 초기화 임박 타임라인 — 7일·30일 롤링 윈도우 타이머가 가동 중인 계정을 초기화 빠른 순으로 정렬 및 잔여 시간 실시간 추적',
        layout: 'card',
      },
      {
        id: 'quota-relay-sync',
        dataUrl: '/assets/aistudio/quota_relay_sync.webp',
        label: 'Firebase 팀 동기화',
        caption:
          '팀 동기화 설정 — 로컬 데모 모드와 Firebase 실시간 팀 동기화 전환, 워크스페이스 멤버 전용 보안 규칙 및 롤링 윈도우 안내',
        layout: 'card',
      },
    ],
  },
  {
    id: 'gogissalon-jeonju',
    number: 'S-10',
    name: '고기싸롱 전주 삼천 평화점',
    category: 'LOCAL · AI-NATIVE WEB',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: 'AI 검색 대응 매장 통합 웹 앱 (GEO/AEO · PWA)',
    status: '라이브 배포 중 · Vercel 퍼블리시',
    theme: 'market',
    publishPlatform: 'Vercel',
    aiStudioAccount: 'paris11741@gmail.com',
    githubAccount: 'jjong1982@gmail.com',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: 'jjong1982@gmail.com',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: 'gogissalon-jeonju',
    firebaseProjectId: '',
    architectureNote:
      '수석 빌더 제작 · AI Studio 계정: paris11741@gmail.com · GitHub · Vercel · Firebase 계정: jjong1982@gmail.com · Vercel 라이브(https://gogissalon-jeonju.vercel.app/) PWA 배포 · Firestore (default) DB(asia-northeast3) + firestore.rules 사전 검증 및 한글 오류 안내 · /admin 네이버 리뷰·소식 스마트 파싱(UI 잡음·사장님 답글 분리, 주간 날짜 분산) · Restaurant JSON-LD & /llms.txt GEO/AEO 동기화',
    isPublished: true,
    visualLabel: 'GOGISSALON JEONJU',
    visualCaption: '스마트콜 ARS · 리뷰 아카이브 · GEO/AEO 구조화',
    summary:
      'AI가 AI를 검색해 매장을 추천하는 시대(GEO/AEO)에 맞춰 구축한 고기싸롱 전주삼천평화점 전용 AI 크롤링·고객 안내 통합 웹 앱입니다. 매장 안내·이용요금·스마트콜 보이는 ARS·메뉴·소식지·사진첩·방문자 리뷰까지 한곳에 담고, 매장 운영자가 주 1회 흐름으로 부담 없이 관리할 수 있는 관리자(/admin) 워크플로우와 데이터 안정성을 결합했습니다.',
    purpose:
      '단순 매장 소개 페이지를 넘어, 운영자가 네이버·당근 리뷰와 새소식을 복사해 붙여넣기만 하면 자동으로 정제해 안전하게 저장하고, 저장된 실제 데이터를 바탕으로 검색엔진과 AI가 매장의 정확한 메뉴·소식·FAQ를 바로 읽어갈 수 있도록 수석 빌더가 제작했습니다.',
    highlights: [
      '운영 자동화 & 스마트 파싱(/admin): 네이버 리뷰·새소식 복붙 시 UI 잡음과 사장님 답글을 자동 분리하고, 손님 후기 뉘앙스를 살린 정리와 주간 날짜 분산을 지원',
      '스키마·보안 사전 검증: Firestore (default) DB(asia-northeast3)와 firestore.rules 기준 사전 검증 및 한글 오류 안내를 적용해 잘못된 저장을 방지',
      'AI 검색(GEO/AEO) 구조화 동기화: 실제 저장된 메뉴·소식·갤러리·FAQ 데이터를 바탕으로 Restaurant JSON-LD 구조화 데이터와 /llms.txt 문맥을 실시간 동기화',
      '매장 이용 통합 경험 & Vercel PWA: 이용요금·주류/점심 혜택, 스마트콜 보이는 ARS(0~5번), 5~122명 단체석·주차 안내를 모바일·데스크톱 PWA로 빠르게 제공',
    ],
    tags: ['AI검색최적화', 'GEO·AEO', '매장웹앱', '스마트파싱', 'PWA'],
    tools: ['AI Studio', 'Gemini', 'Firebase', 'React', 'Tailwind CSS', 'Vercel'],
    link: 'https://gogissalon-jeonju.vercel.app/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 6장 보기)',
    startedAt: '2026.12.18',
    updatedAt: '',
    safetyOrCheckNote:
      'Vercel 라이브 주소(gogissalon-jeonju.vercel.app) 및 편집 스크린샷 6장 연결 완료 · AI Studio(paris11741) · GitHub/Vercel/Firebase(jjong1982) 비공개 /apps 격리',
    screenshots: [
      {
        id: 'gogissalon-home',
        dataUrl: '/assets/aistudio/gogissalon_home.webp',
        label: '메인 홈 · 이용요금',
        caption:
          '고기싸롱 전주삼천평화점 메인 홈 — 매장 히어로 배너, 네이버 예약·스마트콜·길찾기, 이용요금 및 핵심 혜택, 매장 이용 요약',
        layout: 'card',
      },
      {
        id: 'gogissalon-ars',
        dataUrl: '/assets/aistudio/gogissalon_ars.webp',
        label: '스마트콜 보이는 ARS',
        caption:
          '스마트콜 보이는 ARS (0~5번) — 통화 연결, 매장 위치, 주차 안내, 영업 시간, 예약 정보를 버튼 한 번으로 즉시 확인',
        layout: 'card',
      },
      {
        id: 'gogissalon-news-promo',
        dataUrl: '/assets/aistudio/gogissalon_news_promo.webp',
        label: '소식지 · 주류/점심',
        caption:
          '매장 소식지 · 주류/이벤트 — 소주·맥주·막걸리 2,000원 및 평일 점심 성인 1인당 셀프바 캔음료(전 품목) 1캔 무료 안내',
        layout: 'card',
      },
      {
        id: 'gogissalon-news-group',
        dataUrl: '/assets/aistudio/gogissalon_news_group.webp',
        label: '소식지 · 대형 단체석',
        caption:
          '매장 소식지 · 계절/모임 — 5인 소모임부터 최대 122명 대형 회식 수용 홀 및 지상·지하 약 20대(2시간 무료) 주차 안내',
        layout: 'card',
      },
      {
        id: 'gogissalon-news-hours',
        dataUrl: '/assets/aistudio/gogissalon_news_hours.webp',
        label: '소식지 · 영업시간',
        caption:
          '매장 소식지 · 정상영업/휴무 — 연중무휴 365일(11:30~22:30, 라스트오더 21:30) 및 주말·공휴일 브레이크타임 없음 안내',
        layout: 'card',
      },
      {
        id: 'gogissalon-reviews',
        dataUrl: '/assets/aistudio/gogissalon_reviews.webp',
        label: '방문자 리뷰 아카이브',
        caption:
          '방문자 리뷰 아카이브 — 네이버 플레이스·당근 비즈니스 실제 방문 후기 선별 및 사장님 답글 분리 관리 화면',
        layout: 'card',
      },
    ],
  },
  {
    id: 'gogimill-junghwasan',
    number: 'S-11',
    name: '고기굽는방앗간 전주중화산점',
    category: 'LOCAL · AI-NATIVE WEB',
    filterGroup: '웹 앱',
    builder: '수석 빌더 (Lead Builder)',
    creator: 'me',
    type: 'AI 검색 대응 매장 통합 웹 앱 (GEO/AEO · PWA)',
    status: '라이브 배포 중 · Vercel 퍼블리시',
    theme: 'study',
    publishPlatform: 'Vercel',
    aiStudioAccount: 'songjung1011201@gmail.com',
    githubAccount: 'jjong1982@gmail.com',
    vercelAccount: 'jjong1982@gmail.com',
    firebaseAccount: 'songjung1011201@gmail.com',
    googleAccount: 'jjong1982@gmail.com',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: 'gogimill-junghwasan-pwa',
    firebaseProjectId: '',
    architectureNote:
      '수석 빌더 제작 · AI Studio & Firebase 계정: songjung1011201@gmail.com · GitHub · Vercel · Gemini 계정: jjong1982@gmail.com · Vercel 라이브(https://gogimill-junghwasan-pwa.vercel.app/) PWA 배포 · 관리자(/admin) 승인 계정(jjong1982@gmail.com) Google 인증 + VITE_ADMIN_EMAIL_HASH 해시 검증 및 Firestore 보안 규칙 적용 · 실제 스마트콜 회선 착신 제어는 네이버 스마트콜 관리화면에서 별도 설정 · JSON-LD & /llms.txt GEO/AEO 동기화',
    isPublished: true,
    visualLabel: 'GOGIMILL JUNGHWASAN',
    visualCaption: '방앗간 세트 · 무료 콜키지 · 공영주차장 & ARS',
    summary:
      '전주 중화산동 고기굽는방앗간의 세트·단품 메뉴, 1,500원 주류·무료 콜키지 정책, 공영주차장 위치, ARS·리뷰·FAQ까지 한 번에 보고 바로 전화·예약으로 이어지는 모바일 최적화 PWA 웹앱입니다. AI가 AI를 검색해 매장을 추천하는 시대(GEO/AEO)에 맞춰 구조화 데이터와 /llms.txt 문맥을 동기화하고, 관리자(/admin) 워크플로우와 데이터 안정성까지 함께 설계했습니다.',
    purpose:
      '고기싸롱 전주삼천평화점과 같은 맥락에서, 첫 방문 손님·가족 외식·회식 모임·자차 방문객이 필요한 핵심 정보만 빠르게 확인하고 바로 예약·문의로 이어지게 하기 위해 수석 빌더가 제작했습니다. 동시에 운영자가 실제 매장 정보·리뷰·소식·FAQ를 안전하게 관리하면 검색엔진과 AI 답변에도 동일한 정보가 일관되게 반영되도록 구성했습니다.',
    highlights: [
      '핵심 정책 & 이용 정보 즉시 확인: 연중무휴 12:00~24:00(브레이크타임 없음, 마지막 입장 22:30, 라스트오더 23:00), 주류 필수 아님, 무료 콜키지(병 수·주류 제한 없음), 소주·맥주·음료 1,500원 정책을 한눈에 정리',
      '전화·ARS·주차 안내 통합: 스마트콜(0507-1382-4292)·대표번호(063-221-4292) 연결, ARS 안내 멘트 미리보기, 근영여고 앞(약 200m)·이중본 뒤(약 570m) 공영주차장 안내를 한 흐름으로 연결',
      '메뉴·4:3 갤러리·리뷰·FAQ 아카이브: 방앗간 A·B·C 세트와 단품·사이드 메뉴, 4:3 비율로 정돈된 매장·메뉴 사진, 방문자 리뷰 시드(50건)·소식지(10건)·문의 대응 FAQ(16개) 구성',
      'AI 검색(GEO/AEO) 구조화 & 보안 관리자(/admin): JSON-LD 구조화 데이터와 /llms.txt·메타 태그 동기화, Google 인증·해시 검증(VITE_ADMIN_EMAIL_HASH) 및 Firestore 규칙 기반의 안전한 매장 운영 지원',
    ],
    tags: ['AI검색최적화', 'GEO·AEO', '매장웹앱', '무료콜키지', 'PWA'],
    tools: ['AI Studio', 'Gemini', 'Firebase', 'React', 'Tailwind CSS', 'Vercel'],
    link: 'https://gogimill-junghwasan-pwa.vercel.app/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 7장 보기)',
    startedAt: '2026.12.19',
    updatedAt: '',
    safetyOrCheckNote:
      'Vercel 라이브 주소(gogimill-junghwasan-pwa.vercel.app) 및 편집 스크린샷 7장 연결 완료 · AI Studio/Firebase(songjung1011201) · GitHub/Vercel/Gemini(jjong1982) 비공개 /apps 격리 · 스마트콜 실제 착신 설정은 네이버 스마트콜 관리화면에서 별도 관리',
    screenshots: [
      {
        id: 'gogimill-home',
        dataUrl: '/assets/aistudio/gogimill_home.webp',
        label: '메인 홈 · 핵심 요약',
        caption:
          '고기굽는방앗간 전주중화산점 메인 홈 — 프리미엄 숯불구이 히어로 배너, 스마트콜·네이버 예약, 영업시간·세트·1,500원 주류·공영주차장 핵심 요약',
        layout: 'card',
      },
      {
        id: 'gogimill-menu-sets',
        dataUrl: '/assets/aistudio/gogimill_menu_sets.webp',
        label: '메뉴판 · 방앗간 세트',
        caption:
          '방앗간 A·B·C 세트 메뉴판 — 셀프바·결제·무료 콜키지 정책 안내, 카테고리 필터, 세트별 중량·구성과 가격 카드',
        layout: 'card',
      },
      {
        id: 'gogimill-menu-pork',
        dataUrl: '/assets/aistudio/gogimill_menu_pork.webp',
        label: '메뉴판 · 주류/돼지',
        caption:
          '소주·맥주·음료 1,500원 및 무료 콜키지 안내 카드와 300g 정량 삼겹살·목살 단품 메뉴 구성',
        layout: 'card',
      },
      {
        id: 'gogimill-menu-special',
        dataUrl: '/assets/aistudio/gogimill_menu_special.webp',
        label: '메뉴판 · 특수부위',
        caption:
          'LA돈갈비·참나무 훈제막창·닭발 등 인기 특수부위 및 양념 메뉴의 4:3 사진·원산지/알레르기·가격 카드',
        layout: 'card',
      },
      {
        id: 'gogimill-gallery',
        dataUrl: '/assets/aistudio/gogimill_gallery.webp',
        label: '매장 · 상차림 갤러리',
        caption:
          '고기굽는방앗간 전주중화산점 갤러리 — 실제 방앗간 A세트 상차림과 백제대로 254 매장 코너 외관·정면 출입구 사진',
        layout: 'card',
      },
      {
        id: 'gogimill-reviews',
        dataUrl: '/assets/aistudio/gogimill_reviews.webp',
        label: '방문자 리뷰 (50건)',
        caption:
          '방문자 리뷰 아카이브 — 평균 평점 5.0 · 등록 리뷰 50건 시드와 네이버·카카오·방문자 출처별 필터링 화면',
        layout: 'card',
      },
      {
        id: 'gogimill-directions',
        dataUrl: '/assets/aistudio/gogimill_directions.webp',
        label: '오시는 길 · 공영주차장',
        caption:
          '오시는 길 및 이용 안내 — 도로명 주소 복사, 지도·예약 링크, 근영여고 앞(200m)·이중본 뒤(570m) 공영주차장 및 스마트콜 연결',
        layout: 'card',
      },
    ],
  },
  {
    id: 'moko-charge',
    number: 'J-07',
    name: '모코충전 (MOKO CHARGE)',
    category: 'GAME · PIXEL PET',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '실시간 기기 연동 레트로 픽셀 펫 웹 앱',
    status: '라이브 배포 중 · AI Studio 퍼블리시',
    theme: 'zami',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'kimhagyeong2@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: 'kimhagyeong2@gmail.com',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · AI Studio & Firebase 계정: kimhagyeong2@gmail.com · AI Studio 라이브 배포(https://battery-pet.ai.studio/) · Google 로그인 클라우드 저장(진행도·도감·코인) 및 홈 화면 추가(PWA) 지원',
    isPublished: true,
    visualLabel: 'MOKO CHARGE',
    visualCaption: '배터리 연동 픽셀 펫 · 인형뽑기 & 낮/밤 보스전',
    summary:
      '내 기기의 배터리 잔량, 충전 여부, 현재 시각이 실시간으로 반영되는 레트로 픽셀아트 펫 육성 게임입니다. 스타터 알 부화와 0코인 무료 커스텀 펫부터 미니게임 2종, 시간대별 보스전, 3종 인형뽑기(집게·타이밍·열쇠), 공명 파편 교환소, 일반 100종·시크릿 25종·변이 도감, 로컬·클라우드 저장과 오늘의 기기 리포트 카드까지 알차게 담았습니다.',
    purpose:
      '매일 확인하는 배터리 잔량과 충전 습관을 재미있는 플레이 루프로 풀어내기 위해 주니어 빌더가 직접 기획·제작했습니다. 접이식 시뮬레이션 패널로 기기 상태를 자유롭게 테스트하고, 게스트 또는 Google 로그인으로 이어서 즐길 수 있도록 구성했습니다.',
    highlights: [
      '스타터 알 부화 & 0코인 무료 커스텀 펫: 볼트 슬라임·섀도우 캣·클라우드 버니 중 1종을 부화하고, 외형·색상·오라·패시브를 조합해 무료로 제작·편집·장착',
      '기기 상태 연동 & 시뮬레이션 패널: 배터리 %, 충전 ON/OFF, 낮·저녁·밤 시간대를 실시간으로 반영하고 하단 접이식 패널로 조건 수동 테스트 지원',
      '미니게임 2종 (알림 방울 · 전압 서지): 물리 바운스 방울 터치(콤보/피버·충전 자동 청소·클러치 세이브)와 타이밍 캐치 최고 기록 저장 및 리포트 반영',
      '시간대별 보스전 (낮/밤 자동 전환): 낮 보스(06:00~17:59)·밤 보스(18:00~05:59)에 보호막, 페이즈 2, 가짜 미끼(디코이), 과열 카운터 패턴 공략',
      '3종 인형뽑기 & 공명 파편 교환소: 집게·타이밍·열쇠 뽑기(300코인·기본 35%, 3연패 +15%/5연패 확정 인양, 황금 힌트 +8%, 타이밍 PERFECT +10%/MISS 20%, 열쇠 실패 파편 +5, 실패 로그 10줄)와 확정 인양권(20)·변이 부스터 +15%(12)·위기 티켓 조각(40)·코인 +1,000(50) 교환',
      '도감·변이·저장·리포트: 일반 100종·시크릿 25종·변이 수집과 Lv.100 각성, 로컬 자동 저장·JSON 백업/복원·Google 클라우드 동기화, 오늘의 기기 리포트 카드(PNG/텍스트) 및 PWA 설치 지원',
    ],
    tags: ['픽셀펫', '인형뽑기', '낮밤보스전', '배터리연동', '주니어빌더'],
    tools: ['AI Studio', 'Gemini', 'Firebase', 'React'],
    link: 'https://battery-pet.ai.studio/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 8장 보기)',
    startedAt: '2026.12.19',
    updatedAt: '2026.12.19',
    safetyOrCheckNote:
      'AI Studio 라이브 주소(battery-pet.ai.studio) 및 v2 편집 스크린샷 8장 연결 완료 · AI Studio/Firebase 계정(kimhagyeong2) 비공개 /apps 격리',
    screenshots: [
      {
        id: 'moko-v2-cover',
        dataUrl: '/assets/aistudio/moko_charge_v2_cover.webp',
        label: '대표 미리보기',
        caption:
          '모코충전 (MOKO CHARGE) 핵심 화면 3종 — 시작·게스트 로그인, 집게 인형뽑기(황금힌트 +8%), 타이밍 STOP 모드',
        layout: 'card',
      },
      {
        id: 'moko-v2-claw',
        dataUrl: '/assets/aistudio/moko_charge_v2_claw.webp',
        label: '인형뽑기 · 집게',
        caption:
          '3종 인형뽑기 집게 모드 — 300코인·기본 35%, 연패 보정(0/5), 확정 인양권, 황금힌트 +8% 캡슐 배치',
        layout: 'card',
      },
      {
        id: 'moko-v2-timing',
        dataUrl: '/assets/aistudio/moko_charge_v2_timing.webp',
        label: '인형뽑기 · 타이밍',
        caption:
          '3종 인형뽑기 타이밍 모드 — 황금 중앙 PERFECT(+10%), 초록 GOOD(+0%), 빨강 MISS(20% 고정) 정밀 STOP 바',
        layout: 'card',
      },
      {
        id: 'moko-v2-key',
        dataUrl: '/assets/aistudio/moko_charge_v2_key.webp',
        label: '인형뽑기 · 열쇠',
        caption:
          '3종 인형뽑기 열쇠 모드 — 1~3번 황금 열쇠 선택, 열쇠 성공 시 실패해도 공명 파편 +5(기본 +2) 지급',
        layout: 'card',
      },
      {
        id: 'moko-v2-bubbles',
        dataUrl: '/assets/aistudio/moko_charge_v2_bubbles.webp',
        label: '알림 방울 게임',
        caption:
          '미니게임 1 알림 방울 — 볼트 슬라임과 함께 파랑(1x)·노랑(2x) 방울을 터뜨리고 빨강 스팸 방울을 피하는 물리 바운스 플레이',
        layout: 'card',
      },
      {
        id: 'moko-v2-surge',
        dataUrl: '/assets/aistudio/moko_charge_v2_surge.webp',
        label: '전압 서지 게임',
        caption:
          '미니게임 2 전압 서지 — 볼트 슬라임 모드, 초록·황금 구간 타이밍 캐치와 10콤보 이상 공명 파편 획득',
        layout: 'tall-mobile',
      },
      {
        id: 'moko-v2-hatch',
        dataUrl: '/assets/aistudio/moko_charge_v2_hatch.webp',
        label: '첫 번째 알 부화',
        caption:
          '첫 알 부화 화면 — 알 3회 터치 부화 및 볼트 슬라임·섀도우 캣·클라우드 버니 스타터 3종 보너스 안내',
        layout: 'tall-mobile',
      },
      {
        id: 'moko-v2-home',
        dataUrl: '/assets/aistudio/moko_charge_v2_home.webp',
        label: '시작 · 로그인',
        caption:
          '모코충전 메인 화면 — 볼트 슬라임 프리뷰, Google 로그인 클라우드 저장(+500 코인), 닉네임 입력 및 게스트로 시작',
        layout: 'tall-mobile',
      },
    ],
  },
  {
    id: 'cool-trade',
    number: 'J-08',
    name: '오늘도 쿨거래',
    category: 'GAME · MARKET SIM',
    filterGroup: '웹 앱',
    builder: '주니어 빌더 (Junior Builder)',
    creator: 'junior',
    type: '모바일 스타일 엔드리스 중고거래 시뮬레이션',
    status: '라이브 배포 중 · AI Studio 퍼블리시',
    theme: 'market',
    publishPlatform: 'AI Studio',
    aiStudioAccount: 'imjisun723@gmail.com',
    githubAccount: '',
    vercelAccount: '',
    firebaseAccount: '',
    googleAccount: '',
    phoneNumber: '',
    githubRepo: '',
    vercelProject: '',
    firebaseProjectId: '',
    architectureNote:
      '주니어 빌더 제작 · AI Studio 계정: imjisun723@gmail.com · AI Studio 라이브 배포(https://cooldeal-game.ai.studio/) · Gemini 활용',
    isPublished: true,
    visualLabel: 'COOL TRADE',
    visualCaption: '감별 · 네고 · 언박싱 · 리셀 엔드리스 거래 게임',
    summary:
      '중고거래의 감별, 네고, 택배 언박싱, 클레임, 수리, 재판매 전 과정을 직접 경험하는 모바일 스타일 엔드리스 시뮬레이션 앱입니다. 5,000개 중복 방지 매물 풀과 일일 시세·이벤트를 기반으로 UV 형광 마스크·확대 렌즈 감별, 타이밍 게이지 네고, 안전결제·계좌이체, 언박싱 손익 확인과 보관 공간·장비 업그레이드를 끊임없이 이어가며 1억+ 타이틀에 도전할 수 있습니다.',
    purpose:
      '일상 속 중고거래의 설렘과 진위 판별·협상의 긴장감을 가볍게 즐길 수 있도록 주니어 빌더가 직접 기획·제작했습니다. 정해진 마감이나 게임오버 없이 자신의 거래 안목과 장비를 성장시키며 자산 목표를 높여가는 루프에 초점을 맞췄습니다.',
    highlights: [
      '엔드리스 자산 성장 운영: 30일 마감이나 게임오버 없이 Day 1, 2, 3… 계속 진행되며, 자산 규모에 따라 100만 → 500만 → 1,000만 → 5,000만 → 1억+ 타이틀로 승급',
      '5,000개 중복 방지 매물 풀 & 일일 시세: 15개 단위 피드(정상 8 / 가품·함정 7 비율, 100만 원+ 고가 매물 포함)가 중복 없이 랜덤 출현하고 소진 시 새 시드로 자동 로테이션되며 카테고리별 시세·이벤트 반영',
      '감별 & 유료 판별 도구 4종: 확대/이동, UV 형광 마스크, 확대 렌즈로 단서를 찾고 UV 자외선 펜·시리얼 조회권·전문가 원격 감정·무게/자석 키트로 감정 신뢰도 향상',
      '채팅 네고 & 결제 선택: 성향이 다른 판매자와 네고 타이밍 게이지(단서 언급·야간 네고 +5% 할인)로 가격을 협상하고 안전결제(예치금) 또는 계좌이체(현금)로 거래',
      '택배 언박싱 · 클레임 · 수리 · 재판매: 수령 직후 등급(S급 민트 등)과 매입가·추정 시세·손익을 확인하고 보관함 입고 후 클레임·수리·리셀 진행',
      '공간·장비 업그레이드 & 체력 회복: 보관 공간·촬영 스튜디오·감별 루페·무게/자석 키트를 강화하고 커피·디저트 휴식으로 HP와 집중력을 관리',
    ],
    tags: ['중고거래시뮬', '감별네고', '엔드리스', '모바일UI', '주니어빌더'],
    tools: ['AI Studio', 'Gemini', 'React'],
    link: 'https://cooldeal-game.ai.studio/',
    linkNote: '라이브 서비스 접속 가능 (스크린샷 7장 보기)',
    startedAt: '2026.12.25',
    updatedAt: '2026.12.25',
    safetyOrCheckNote:
      'AI Studio 라이브 주소(cooldeal-game.ai.studio) 및 편집 스크린샷 7장 연결 완료 · AI Studio 계정(imjisun723) 비공개 /apps 격리',
    screenshots: [
      {
        id: 'cool-trade-cover',
        dataUrl: '/assets/aistudio/cool_trade_cover.webp',
        label: '대표 미리보기',
        caption:
          '오늘도 쿨거래 핵심 화면 3종 — 감별 렌즈·판별 도구, 5,000개 중복방지 매물 피드, 채팅 네고 타이밍 게이지',
        layout: 'card',
      },
      {
        id: 'cool-trade-feed',
        dataUrl: '/assets/aistudio/cool_trade_feed.webp',
        label: '홈 매물 피드',
        caption:
          '엔드리스 Day 1 홈 피드 — 자산·매너온도(36.5°C)·HP·예치금, 오늘의 이벤트·카테고리 시세, 15/5,000 중복방지 매물 및 100만+ 필터',
        layout: 'tall-mobile',
      },
      {
        id: 'cool-trade-inspect',
        dataUrl: '/assets/aistudio/cool_trade_inspect.webp',
        label: '감별 · 판별 도구',
        caption:
          '감별 화면 — 확대 렌즈(1.0~2.0x)·UV 마스크와 단서 마커(1·2·3), 감정 신뢰도, 유료 판별 도구 4종(UV 펜·시리얼 조회권·원격 감정·무게/자석 키트)',
        layout: 'tall-mobile',
      },
      {
        id: 'cool-trade-chat',
        dataUrl: '/assets/aistudio/cool_trade_chat.webp',
        label: '채팅 네고 · 결제',
        caption:
          '판매자별 채팅 네고 — 네고 타이밍 게이지(쿨거래 존·야간 네고 보너스 +5% 할인) 및 안전결제(예치금)·계좌이체(현금) 확정',
        layout: 'tall-mobile',
      },
      {
        id: 'cool-trade-unbox',
        dataUrl: '/assets/aistudio/cool_trade_unbox.webp',
        label: '택배 언박싱',
        caption:
          '택배 언박싱 결과 — 안전결제 보호 여부, 등급(S급 민트), 매입가·추정 시세·손익(+₩114,000) 즉시 확인 및 보관함 입고',
        layout: 'tall-mobile',
      },
      {
        id: 'cool-trade-shop',
        dataUrl: '/assets/aistudio/cool_trade_shop.webp',
        label: '공간 · 장비 업글',
        caption:
          '내 물건 공간·장비 및 휴식 — HP 회복(커피·디저트)과 보관 공간·촬영 스튜디오·감별 루페·무게/자석 키트 업그레이드',
        layout: 'tall-mobile',
      },
      {
        id: 'cool-trade-start',
        dataUrl: '/assets/aistudio/cool_trade_start.webp',
        label: '시작 · 아바타',
        caption:
          '오늘도 쿨거래 시작 화면 — 6종 기본 아바타 선택과 닉네임(2~10자) 생성 후 바로 동네 중고거래 시작',
        layout: 'tall-mobile',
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

export function getBuilderNumberPrefix(builder: string, explicitCreator?: string): string {
  const creator = inferCreator(builder, explicitCreator);
  if (creator === 'junior') return 'J-';
  if (creator === 'together') return 'T-';
  return 'S-';
}

export function getNextBuilderNumber(
  projects: Array<{ number: string; builder?: string; creator?: string }>,
  builder: string,
  explicitCreator?: string
): string {
  const prefix = getBuilderNumberPrefix(builder, explicitCreator);
  let maxSeq = 0;
  for (const item of projects) {
    const raw = (item.number || '').trim().toUpperCase();
    if (!raw.startsWith(prefix)) continue;
    const match = raw.slice(prefix.length).match(/^(\d+)/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(2, '0')}`;
}

function parseTrailingOrderNumber(numStr: string): number {
  const match = (numStr || '').trim().match(/(\d+)$/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

export function sortProjectsChronologically<T extends { number: string; startedAt?: string }>(
  list: T[]
): T[] {
  return [...list].sort((a, b) => {
    const dateA = (a.startedAt || '0000.00.00').trim();
    const dateB = (b.startedAt || '0000.00.00').trim();
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    const numA = parseTrailingOrderNumber(a.number);
    const numB = parseTrailingOrderNumber(b.number);
    if (numA !== numB) return numB - numA;
    return b.number.localeCompare(a.number, 'en', { numeric: true });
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

export function getSafeExternalUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!/^https?:\/\//i.test(trimmed) || /[\u0000-\u001f\u007f\s]/.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function getSafeImageSrc(rawUrl?: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return '';
  if (/^\/[^/]/.test(trimmed)) {
    if (trimmed.includes('..') || trimmed.includes('\\')) return '';
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return getSafeExternalUrl(trimmed);
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.replace(/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i, (prefix) =>
      prefix.toLowerCase()
    );
  }
  return '';
}

export function normalizeAssetUrl(rawUrl: string): string {
  const safeUrl = getSafeImageSrc(rawUrl);
  if (!safeUrl) return '';
  if (safeUrl.startsWith('/assets/aistudio/') && safeUrl.endsWith('.png')) {
    return `${safeUrl.slice(0, -4)}.webp`;
  }
  return safeUrl;
}

export function normalizeScreenshots(raw: unknown): ProjectScreenshot[] {
  if (!Array.isArray(raw)) return [];
  const results: ProjectScreenshot[] = [];
  for (let idx = 0; idx < Math.min(raw.length, 20); idx += 1) {
    const item = raw[idx];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<ProjectScreenshot>;
    if (typeof obj.dataUrl !== 'string' || !obj.dataUrl.trim()) continue;
    const normalizedUrl = normalizeAssetUrl(obj.dataUrl);
    if (!normalizedUrl || normalizedUrl.length > 700000) continue;
    const shot: ProjectScreenshot = {
      id: sanitizeProjectId(typeof obj.id === 'string' && obj.id ? obj.id : `shot-${idx + 1}`),
      dataUrl: normalizedUrl,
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

export function isPublicDeployLinkPrivate(project: {
  id: string;
  linkNote?: string;
  safetyOrCheckNote?: string;
}): boolean {
  const cleanId = sanitizeProjectId(project.id);
  return (
    cleanId === 'sol-daye-study' ||
    cleanId === 'price-tracker' ||
    cleanId === 'pos-remote-touch' ||
    cleanId === 'quota-relay' ||
    Boolean(project.linkNote && project.linkNote.includes('배포 주소는 비공개')) ||
    Boolean(project.safetyOrCheckNote && project.safetyOrCheckNote.includes('배포 주소만'))
  );
}

export function sanitizePublicProject(project: PortfolioProject): PortfolioProject {
  const hideLink = isPublicDeployLinkPrivate(project);
  const safeLink = hideLink ? '' : getSafeExternalUrl(project.link);
  const safePending = hideLink ? '' : getSafeExternalUrl(project.pendingUrl);
  return {
    id: project.id,
    number: project.number,
    name: project.name,
    category: project.category,
    filterGroup: project.filterGroup,
    builder: project.builder,
    creator: project.creator,
    type: project.type,
    status: project.status,
    theme: project.theme,
    visualLabel: project.visualLabel,
    visualCaption: project.visualCaption,
    summary: project.summary,
    purpose: project.purpose,
    highlights: project.highlights,
    tags: project.tags,
    tools: project.tools,
    link: safeLink,
    ...(safePending ? { pendingUrl: safePending } : {}),
    linkNote: hideLink ? '실사용 중이라 배포 주소는 비공개입니다' : project.linkNote,
    startedAt: project.startedAt,
    updatedAt: project.updatedAt,
    safetyOrCheckNote: '',
    screenshots: normalizeScreenshots(project.screenshots),
  };
}

export function toShowcasePayload(
  project: ManagedProject,
  ownerUid: string,
  createdAtValue: unknown,
  syncedAtValue: unknown
): Record<string, unknown> {
  const cleanId = sanitizeProjectId(project.id);
  const hideLink = isPublicDeployLinkPrivate(project);
  const cleanName = (project.name || '').trim().slice(0, 120) || '이름 없는 앱';
  const safeLink = hideLink ? '' : getSafeExternalUrl(project.link).slice(0, 500);
  const safePending = hideLink ? '' : getSafeExternalUrl(project.pendingUrl).slice(0, 500);
  const payload: Record<string, unknown> = {
    id: cleanId,
    number:
      (project.number || '').trim().slice(0, 16) ||
      `${getBuilderNumberPrefix(project.builder, project.creator)}01`,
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
    link: safeLink,
    linkNote: hideLink
      ? '실사용 중이라 배포 주소는 비공개입니다'
      : (project.linkNote || '').trim().slice(0, 200),
    startedAt: (project.startedAt || '').trim().slice(0, 30),
    updatedAt: (project.updatedAt || '').trim().slice(0, 30),
    screenshots: normalizeScreenshots(project.screenshots),
    ownerUid: ownerUid.slice(0, 128),
    createdAt: createdAtValue,
    syncedAt: syncedAtValue,
  };
  if (safePending) {
    payload.pendingUrl = safePending;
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
  const privateLink = getSafeExternalUrl(project.link).slice(0, 500);
  const privatePending = getSafeExternalUrl(project.pendingUrl).slice(0, 500);
  const payload: Record<string, unknown> = {
    ...base,
    link: privateLink,
    linkNote: (project.linkNote || '').trim().slice(0, 200),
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
  if (privatePending) {
    payload.pendingUrl = privatePending;
  }
  return payload;
}
