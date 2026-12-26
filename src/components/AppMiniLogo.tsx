import type { PortfolioProject } from '../data/projects';

interface AppMiniLogoProps {
  project: Pick<PortfolioProject, 'id' | 'theme' | 'filterGroup' | 'name'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppMiniLogoProps['size']>, string> = {
  sm: 'h-8 w-8 rounded-[9px]',
  md: 'h-10 w-10 rounded-[11px]',
  lg: 'h-12 w-12 rounded-[13px]',
};

export function AppMiniLogo({
  project,
  size = 'md',
  className = '',
}: AppMiniLogoProps) {
  const boxClass = `relative inline-flex shrink-0 items-center justify-center overflow-hidden shadow-[0_2px_6px_rgba(28,27,25,0.12)] ring-1 ring-black/8 ${SIZE_CLASSES[size]} ${className}`;

  switch (project.id) {
    case 'omona-routine':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="omonaBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#162825" />
                <stop offset="100%" stopColor="#0f1417" />
              </linearGradient>
              <linearGradient id="omonaFlame" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#ffd166" />
                <stop offset="55%" stopColor="#ff6b35" />
                <stop offset="100%" stopColor="#e63946" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#omonaBg)" />
            <circle
              cx="20"
              cy="20"
              r="14.5"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.8"
              strokeOpacity="0.7"
              strokeDasharray="62 18"
            />
            <path
              d="M20.4 9.5c.6 3.5-1.5 5.4-3.1 7.2-1.8 2-2.8 4-2.5 6.4.4 3.1 2.9 5.5 6.1 5.5 3.6 0 6.3-2.8 6.3-6.5 0-3.4-2-6.1-4.3-8.3-.3 1.8-1 2.7-2 3-.1-2.5.4-4.7-.5-7.3z"
              fill="url(#omonaFlame)"
            />
            <path
              d="M20.2 19.2c-1.5 1.4-2.2 2.8-2 4.3.2 1.4 1.3 2.5 2.7 2.5 1.5 0 2.6-1.2 2.6-2.8 0-1.6-.9-2.8-2.2-3.9-.2.7-.6 1.1-1.1 1.2v-1.3z"
              fill="#fff3c4"
            />
          </svg>
        </span>
      );

    case 'my-score-snu':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="snuBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#snuBg)" />
            <circle cx="31" cy="9" r="7" fill="#60a5fa" fillOpacity="0.22" />
            <path d="M20 11L9 16.5L20 22L31 16.5L20 11Z" fill="#ffffff" />
            <path
              d="M13 19.5V25c0 1.8 3.1 3.5 7 3.5s7-1.7 7-3.5v-5.5l-7 3.5-7-3.5z"
              fill="#dbeafe"
            />
            <path
              d="M30 17v7.5"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="30" cy="25.5" r="1.6" fill="#fbbf24" />
          </svg>
        </span>
      );

    case 'k-pyramid':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="pyrBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#059669" />
                <stop offset="100%" stopColor="#065f46" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#pyrBg)" />
            <path d="M20 9L24.6 17H15.4L20 9Z" fill="#fde68a" />
            <path d="M14.3 19H25.7L28.5 24H11.5L14.3 19Z" fill="#a7f3d0" />
            <path d="M10.4 26H29.6L32.5 31H7.5L10.4 26Z" fill="#ffffff" />
          </svg>
        </span>
      );

    case 'wrong-way':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="wwBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#312e81" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#wwBg)" />
            <path
              d="M14 29V12M14 12L9.5 16.5M14 12L18.5 16.5"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M26 11V28M26 28L21.5 23.5M26 28L30.5 23.5"
              stroke="#fbbf24"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </span>
      );

    case 'mini-motorways':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <rect width="40" height="40" fill="#fbf6ec" />
            <path
              d="M4 10H36M4 20H36M4 30H36M10 4V36M20 4V36M30 4V36"
              stroke="#ebe3d2"
              strokeWidth="1"
            />
            <path
              d="M8 29H19C21.2 29 22 28 22 25.8V14C22 11.8 23.2 11 25.4 11H32"
              fill="none"
              stroke="#334155"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <rect x="6.5" y="25.5" width="7" height="7" rx="1.5" fill="#ef4444" />
            <rect x="27" y="7.5" width="7" height="7" rx="1.8" fill="#3b82f6" />
            <circle cx="22" cy="20" r="2.2" fill="#f59e0b" />
          </svg>
        </span>
      );

    case 'sol-daye-study':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <rect width="40" height="40" fill="#f6ede2" />
            <rect x="9" y="8" width="22" height="24" rx="3" fill="#92361e" />
            <rect x="12" y="8" width="2.5" height="24" fill="#6f2512" />
            <rect x="17" y="13" width="10" height="2.4" rx="1.2" fill="#fdf8f5" />
            <rect x="17" y="18" width="7" height="2.2" rx="1.1" fill="#fedc94" />
            <circle cx="26.5" cy="26.5" r="5" fill="#41594c" />
            <path
              d="M24.3 26.5l1.5 1.5 3-3"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );

    case 'zami-research':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <rect width="40" height="40" fill="#171614" />
            <circle
              cx="20"
              cy="20"
              r="11.5"
              fill="none"
              stroke="#c4924c"
              strokeWidth="1.5"
            />
            <path
              d="M20 10.5L22.5 17.5L29.5 20L22.5 22.5L20 29.5L17.5 22.5L10.5 20L17.5 17.5Z"
              fill="#fedc94"
            />
            <circle cx="20" cy="20" r="2.2" fill="#171614" />
          </svg>
        </span>
      );

    case 'price-tracker':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <rect width="40" height="40" fill="#41594c" />
            <path
              d="M11 12h11l8 8-9 9-10-10V12z"
              fill="#fdf8f5"
            />
            <circle cx="15.5" cy="16.5" r="1.8" fill="#41594c" />
            <path
              d="M19 21l2.5 2.5 4-4"
              fill="none"
              stroke="#92361e"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );

    case 'pdf-to-jpg':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <rect width="40" height="40" fill="#eee9e2" />
            <path d="M10 8h14l6 6v18H10V8z" fill="#ffffff" stroke="#1c1b19" strokeWidth="1.6" />
            <path d="M24 8v6h6" fill="#dfd9cb" />
            <rect x="13" y="21" width="14" height="8" rx="1.5" fill="#92361e" />
            <text
              x="20"
              y="26.8"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="6"
              fontWeight="700"
              fontFamily="monospace"
            >
              JPG
            </text>
          </svg>
        </span>
      );

    case 'family-maker-book':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <rect width="40" height="40" fill="#92361e" />
            <path
              d="M13 10h14a2 2 0 0 1 2 2v19l-9-5-9 5V12a2 2 0 0 1 2-2z"
              fill="#fdf8f5"
            />
            <path
              d="M16 15.5h8M16 19.5h5"
              stroke="#92361e"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );

    case 'jinan-fresh':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="jinanBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2e6f40" />
                <stop offset="100%" stopColor="#1b4332" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#jinanBg)" />
            <path
              d="M7 29l8-11 6 7 4-5 8 9H7z"
              fill="#d8f3dc"
              fillOpacity="0.92"
            />
            <path
              d="M20 10c3.2 0 5.5 2.1 5.5 5.2-3.1 0-5.5-2.1-5.5-5.2z"
              fill="#95d5b2"
            />
          </svg>
        </span>
      );

    case 'filter-note':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="fnBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#fnBg)" />
            <rect x="11" y="13" width="4.5" height="15" rx="2.2" fill="#e0f2fe" />
            <rect x="17.8" y="10" width="4.5" height="18" rx="2.2" fill="#ffffff" />
            <rect x="24.5" y="15" width="4.5" height="13" rx="2.2" fill="#7dd3fc" />
          </svg>
        </span>
      );

    case 'flash-edge':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="feBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#081523" />
                <stop offset="100%" stopColor="#040911" />
              </linearGradient>
              <linearGradient id="feSlash" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="55%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#feBg)" />
            <circle
              cx="20"
              cy="20"
              r="11.5"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="1.6"
              strokeOpacity="0.85"
            />
            <circle
              cx="20"
              cy="20"
              r="6.2"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.2"
              strokeOpacity="0.55"
              strokeDasharray="6 3"
            />
            <path
              d="M20 5.5v4.5M20 30v4.5M5.5 20H10M30 20h4.5"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            <path
              d="M11 29L29 11"
              stroke="url(#feSlash)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="20" cy="20" r="2.3" fill="#fbbf24" />
          </svg>
        </span>
      );

    case 'pos-remote-touch':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="posBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1447e6" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#posBg)" />
            <rect
              x="8.5"
              y="10.5"
              width="17.5"
              height="13.5"
              rx="2.4"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.1"
            />
            <path
              d="M14.5 27.5h5.5M17.2 24v3.5"
              stroke="#dbeafe"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect
              x="22.5"
              y="16.5"
              width="9.5"
              height="14.5"
              rx="2.3"
              fill="#1447e6"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <circle cx="27.25" cy="27.6" r="1.15" fill="#93c5fd" />
            <circle cx="30" cy="10.5" r="2.2" fill="#34d399" />
          </svg>
        </span>
      );

    case 'quota-relay':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="qrBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#qrBg)" />
            <circle
              cx="20"
              cy="20"
              r="11.5"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="44 18"
            />
            <path
              d="M25.5 9.2L29.2 12.2L24.8 14.5"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="13" y="16" width="5.5" height="9" rx="1.6" fill="#10b981" />
            <rect x="21.5" y="14" width="5.5" height="11" rx="1.6" fill="#60a5fa" />
          </svg>
        </span>
      );

    case 'gogissalon-jeonju':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="gogiBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a31136" />
                <stop offset="100%" stopColor="#58061c" />
              </linearGradient>
              <radialGradient id="gogiEmber" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="gogiMeat" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff7a66" />
                <stop offset="100%" stopColor="#d94236" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#gogiBg)" />
            <ellipse cx="20" cy="31" rx="13" ry="6.5" fill="url(#gogiEmber)" />
            {/* Sizzling aroma ribbons above the grill */}
            <path
              d="M15.4 10.8c-.8-1.3.8-2.3 0-3.6"
              fill="none"
              stroke="#fde68a"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M20 10.2c-.9-1.5.9-2.6 0-4.2"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
            <path
              d="M24.6 10.8c-.8-1.3.8-2.3 0-3.6"
              fill="none"
              stroke="#fde68a"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Round charcoal grill grate */}
            <circle
              cx="20"
              cy="23.2"
              r="10.8"
              fill="#1d1213"
              stroke="#fdf0f3"
              strokeWidth="1.5"
            />
            <path
              d="M14 15.2v16M18 13.4v19.6M22 13.4v19.6M26 15.2v16"
              stroke="#5c4244"
              strokeWidth="1.15"
              strokeLinecap="round"
            />
            <path
              d="M12.8 28.5c2 2.2 4.6 3.4 7.2 3.4s5.2-1.2 7.2-3.4"
              fill="none"
              stroke="#ff7b29"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeOpacity="0.7"
            />
            {/* Seared BBQ meat cut with marbling & sear marks */}
            <g transform="rotate(-15 20 22.8)">
              <path
                d="M12.2 22.3c0-2.5 1.8-4.1 5.3-4.1h5c3.3 0 5.3 1.4 5.3 3.8 0 2.7-2.1 4.7-5.8 4.7h-4.5c-3.4 0-5.3-1.8-5.3-4.4z"
                fill="url(#gogiMeat)"
                stroke="#290b10"
                strokeWidth="0.8"
              />
              <path
                d="M14.2 20c1.7-.7 4.4-.8 7-.5 2 .2 3.6.7 4.5 1.3"
                fill="none"
                stroke="#fff4f0"
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <path
                d="M15.8 21.1l-1.3 3.5M19.8 20.8l-1.3 3.9M23.8 21.1l-1.3 3.5"
                stroke="#3b0c15"
                strokeWidth="1.45"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </span>
      );

    case 'gogimill-junghwasan':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="gogiMillBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e6b50" />
                <stop offset="100%" stopColor="#0d3526" />
              </linearGradient>
              <radialGradient id="gogiMillEmber" cx="0.5" cy="0.55" r="0.48">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="52%" stopColor="#ea580c" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </radialGradient>
            </defs>
            <rect width="40" height="40" fill="url(#gogiMillBg)" />
            {/* Millstone outer ring with carved notch ticks (방앗간) */}
            <circle
              cx="20"
              cy="20.5"
              r="12.6"
              fill="#1c1917"
              stroke="#f5e6d3"
              strokeWidth="1.6"
            />
            <circle
              cx="20"
              cy="20.5"
              r="10.2"
              fill="none"
              stroke="#d6b48c"
              strokeWidth="1.4"
              strokeDasharray="2.2 2.95"
            />
            {/* Glowing charcoal fire pit core (숯불) */}
            <circle cx="20" cy="20.5" r="7.4" fill="url(#gogiMillEmber)" />
            {/* Subtle flame crest */}
            <path
              d="M20.2 14.3c.6 1.8-1 2.7-1.7 3.8-.8 1.2-.8 2.8.2 3.8.9.9 2.6.9 3.4-.1.9-1.1.7-2.6-.3-3.7-.3.7-.7 1.1-1.1 1.2.1-1.6.4-3.1-.5-5z"
              fill="#fef3c7"
              fillOpacity="0.92"
            />
            {/* Cast-iron grill grate bars across the embers */}
            <path
              d="M13.2 18.2h13.6M12.7 21h14.6M13.5 23.8h13"
              stroke="#1c1917"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
            {/* Subtle warm highlight dot on rim representing millstone pivot */}
            <circle cx="20" cy="7.9" r="1.4" fill="#f5e6d3" />
          </svg>
        </span>
      );

    case 'moko-charge':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg
            viewBox="0 0 40 40"
            className="h-full w-full"
            shapeRendering="crispEdges"
          >
            <defs>
              <linearGradient id="mokoBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#232038" />
                <stop offset="100%" stopColor="#110f1c" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#mokoBg)" />
            {/* Pixel inner frame glow */}
            <rect
              x="4"
              y="4"
              width="32"
              height="32"
              rx="5"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.4"
              strokeOpacity="0.65"
            />
            {/* Tiny golden lightning spark top-right */}
            <rect x="27" y="10" width="2" height="2" fill="#facc15" />
            <rect x="25" y="12" width="2" height="2" fill="#fde047" />
            <rect x="29" y="12" width="2" height="2" fill="#fde047" />
            <rect x="27" y="14" width="2" height="2" fill="#facc15" />
            {/* Tiny antenna spark top */}
            <rect x="19" y="8" width="2" height="2" fill="#fde047" />
            <rect x="17" y="10" width="2" height="2" fill="#38bdf8" />
            {/* Pixel blue slime body */}
            <rect x="16" y="14" width="8" height="2" fill="#0c4a6e" />
            <rect x="13" y="16" width="14" height="2" fill="#0ea5e9" />
            <rect x="11" y="18" width="18" height="8" fill="#38bdf8" />
            <rect x="12" y="18" width="4" height="3" fill="#bae6fd" />
            <rect x="10" y="26" width="20" height="3" fill="#0284c7" />
            <rect x="12" y="29" width="16" height="2" fill="#075985" />
            {/* Cute eyes & rosy pixel cheeks */}
            <rect x="14" y="21" width="3" height="2" fill="#0f172a" />
            <rect x="23" y="21" width="3" height="2" fill="#0f172a" />
            <rect x="12" y="23" width="2" height="1.8" fill="#fb7185" />
            <rect x="26" y="23" width="2" height="1.8" fill="#fb7185" />
            <rect x="18" y="23" width="4" height="1.5" fill="#0c4a6e" />
          </svg>
        </span>
      );

    case 'cool-trade':
      return (
        <span className={boxClass} aria-hidden="true">
          <svg viewBox="0 0 40 40" className="h-full w-full">
            <defs>
              <linearGradient id="coolTradeBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
              <linearGradient id="coolTradeBag" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
              <linearGradient id="coolTradeArrow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#bef264" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>
            <rect width="40" height="40" fill="url(#coolTradeBg)" />
            {/* Bag shadow */}
            <ellipse cx="20" cy="30.5" rx="9" ry="2.2" fill="#0f766e" fillOpacity="0.28" />
            {/* Bag handles */}
            <path
              d="M15.8 14.5v-2.2a4.2 4.2 0 0 1 8.4 0v2.2"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Shopping bag body */}
            <path
              d="M12.2 14h15.6l1.4 14.2a2.2 2.2 0 0 1-2.2 2.4H13a2.2 2.2 0 0 1-2.2-2.4L12.2 14z"
              fill="url(#coolTradeBag)"
            />
            {/* Circular exchange arrow */}
            <path
              d="M15.4 20.6a6.2 6.2 0 0 1 9.6-1.9l1.2-1.4v4.8h-4.7l1.3-1.5a3.5 3.5 0 0 0-5.1 1.1"
              fill="none"
              stroke="url(#coolTradeArrow)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M25.6 24.4a6.2 6.2 0 0 1-9.6 1.9l-1.2 1.4v-4.8h4.7l-1.3 1.5a3.5 3.5 0 0 0 5.1-1.1"
              fill="none"
              stroke="url(#coolTradeArrow)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );

    default: {
      const fallbackBg =
        project.theme === 'zami'
          ? '#171614'
          : project.theme === 'market'
            ? '#41594c'
            : project.theme === 'edu'
              ? '#2563eb'
              : '#92361e';
      const initial = project.name.trim().slice(0, 1) || 'A';
      return (
        <span
          className={boxClass}
          style={{ backgroundColor: fallbackBg }}
          aria-hidden="true"
        >
          <span className="font-mono text-sm font-bold text-white">{initial}</span>
        </span>
      );
    }
  }
}
