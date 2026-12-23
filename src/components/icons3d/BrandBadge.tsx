import React from 'react';

interface BrandBadgeProps {
  year: number;
  compact?: boolean;
}

/**
 * Original minimal tilted blue double-arrow/ticket badge mark (NOT Atlassian's logo)
 * paired with "{year} Wrapped".
 */
export const BrandBadge: React.FC<BrandBadgeProps> = ({ year, compact = false }) => {
  return (
    <div className="flex items-center gap-2 select-none">
      <div
        className={`flex items-center justify-center rounded-lg border border-slate-900/6 bg-white/90 ${
          compact ? 'h-5 w-5 rounded-md' : 'h-7 w-7 rounded-[9px]'
        }`}
        style={{
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.95), 0 3px 8px -2px rgba(37,99,235,0.18), 0 1px 2px rgba(15,23,42,0.06)',
        }}
      >
        <svg
          viewBox="0 0 24 24"
          className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="brand-mark-grad" x1="3" y1="20" x2="21" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          {/* Original tilted forward-shipping ticket/arrow glyph */}
          <path
            d="M5.5 14.5L13 7M13 7H7.5M13 7V12.5"
            stroke="url(#brand-mark-grad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 17.5L18.5 10M18.5 10H13.5M18.5 10V15"
            stroke="url(#brand-mark-grad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
        </svg>
      </div>
      <span
        className={`font-medium tracking-[-0.015em] text-slate-800 ${
          compact ? 'text-[10px]' : 'text-[15px]'
        }`}
      >
        {year} Wrapped
      </span>
    </div>
  );
};
