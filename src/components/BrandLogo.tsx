import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  compact = false,
  onClick,
}) => {
  const gradientId = React.useId();

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg cursor-pointer"
      aria-label="CareerBridge AI Home"
    >
      <span className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10 border border-indigo-500/20 group-hover:border-indigo-500/40 transition-colors duration-200 shrink-0">
        <svg
          width="24"
          height="24"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:scale-105"
        >
          <defs>
            <linearGradient id={gradientId} x1="2" y1="22" x2="26" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="50%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
          </defs>
          {/* Bridge deck & arch connecting two career milestones */}
          <path
            d="M4 20.5C6.8 13.5 10.6 10.5 14 10.5C17.4 10.5 21.2 13.5 24 20.5"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M3.5 20.5H24.5"
            stroke={`url(#${gradientId})`}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
          {/* Left node (Education) & Right node (Career) */}
          <circle cx="4.5" cy="20.5" r="2.2" fill="#2563EB" />
          <circle cx="23.5" cy="20.5" r="2.2" fill="#9333EA" />
          {/* Subtle AI 4-point sparkle at the bridge apex */}
          <path
            d="M14 3.5L14.85 5.9L17.25 6.75L14.85 7.6L14 10L13.15 7.6L10.75 6.75L13.15 5.9L14 3.5Z"
            fill={`url(#${gradientId})`}
          />
        </svg>
      </span>

      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight flex items-center gap-1 whitespace-nowrap">
          <span className={variant === 'dark' ? 'text-white' : 'text-slate-900'}>
            CareerBridge
          </span>
          <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
            AI
          </span>
        </span>
      )}
    </button>
  );
};
