import React from 'react';
import { motion } from 'framer-motion';
import { EmeraldCheckSphere } from './EmeraldCheck3D';

interface CoverTicketFan3DProps {
  year: number;
  tiltX?: number;
  tiltY?: number;
}

/**
 * Spatial 3D cover centerpiece: 3 translucent glass ticket cards fanning out
 * behind a sculpted metallic-cobalt 3D year numeral + glossy emerald check sphere
 * and delicate glass confetti specks (Slide 1).
 */
export const CoverTicketFan3D: React.FC<CoverTicketFan3DProps> = ({
  year,
  tiltX = 0,
  tiltY = 0,
}) => {
  const yearText = String(year);

  return (
    <div className="relative mx-auto flex h-[300px] w-[300px] items-center justify-center select-none">
      {/* Delicate floating translucent confetti specks */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          transform: `translate3d(${tiltX * -6}px, ${tiltY * -6}px, 0)`,
        }}
      >
        <span
          className="absolute left-[15%] top-[10%] h-4 w-2 rounded-[2px] rotate-[28deg] bg-gradient-to-b from-emerald-300/90 to-emerald-500/80 shadow-sm"
        />
        <span
          className="absolute right-[13%] top-[12%] h-5 w-2.5 rounded-[3px] rotate-[-35deg] bg-gradient-to-b from-teal-300/80 to-emerald-400/70 shadow-sm"
        />
        <span
          className="absolute right-[10%] top-[24%] h-2.5 w-2.5 rounded-[2px] rotate-[20deg] bg-violet-400/75"
        />
        <span
          className="absolute left-[6%] top-[68%] h-3.5 w-2 rounded-[2px] rotate-[-48deg] bg-emerald-400/80"
        />
        <span
          className="absolute right-[6%] top-[62%] h-2.5 w-3.5 rounded-[2px] rotate-[28deg] bg-orange-400/80"
        />
        <span
          className="absolute left-[10%] bottom-[12%] h-2.5 w-3.5 rounded-[2px] rotate-[-25deg] bg-rose-400/80"
        />
        <span
          className="absolute left-[26%] bottom-[3%] h-2.5 w-2.5 rounded-[2px] rotate-[38deg] bg-blue-400/80"
        />
      </motion.div>

      {/* Left tilted glass ticket card */}
      <motion.div
        initial={{ opacity: 0, rotate: -6, x: 24, y: 18, scale: 0.9 }}
        animate={{
          opacity: 1,
          rotate: -22,
          x: -54 + tiltX * 5,
          y: 12 + tiltY * 5,
          scale: 1,
        }}
        transition={{ type: 'spring', stiffness: 190, damping: 20, delay: 0.08 }}
        className="absolute h-[176px] w-[112px] rounded-[20px] border border-white/85 p-3"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.92) 0%, rgba(235,241,252,0.72) 100%)',
          backdropFilter: 'blur(10px)',
          boxShadow:
            'inset 0 1.5px 0 rgba(255,255,255,0.95), 0 18px 34px -12px rgba(30,41,59,0.16), 0 2px 6px rgba(15,23,42,0.05)',
        }}
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-blue-400 to-blue-600 shadow-[0_4px_10px_rgba(37,99,235,0.3)]">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <path d="M3.5 8.5L6.5 11.5L12.5 5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-12 rounded-full bg-slate-300/70" />
          <div className="h-1.5 w-16 rounded-full bg-slate-200/80" />
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
        </div>
      </motion.div>

      {/* Center upright glass ticket card */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.92 }}
        animate={{
          opacity: 1,
          rotate: -3,
          x: -2 + tiltX * 3.5,
          y: -16 + tiltY * 3.5,
          scale: 1,
        }}
        transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.02 }}
        className="absolute h-[190px] w-[118px] rounded-[22px] border border-white/90 p-3.5"
        style={{
          background:
            'linear-gradient(160deg, rgba(255,255,255,0.96) 0%, rgba(238,243,250,0.82) 100%)',
          backdropFilter: 'blur(12px)',
          boxShadow:
            'inset 0 1.5px 0 rgba(255,255,255,1), 0 22px 42px -14px rgba(30,41,59,0.18), 0 3px 8px rgba(15,23,42,0.05)',
        }}
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_4px_10px_rgba(16,185,129,0.28)]">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <path d="M4.5 3.5H11.5V12.5L8 10L4.5 12.5V3.5Z" fill="white" />
          </svg>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-14 rounded-full bg-slate-300/75" />
          <div className="h-1.5 w-16 rounded-full bg-slate-200/80" />
          <div className="h-1.5 w-10 rounded-full bg-slate-200/60" />
        </div>
        <div className="mt-8 space-y-1.5">
          <div className="h-1.5 w-16 rounded-full bg-slate-300/65" />
          <div className="h-1.5 w-12 rounded-full bg-slate-200/75" />
        </div>
      </motion.div>

      {/* Right tilted glass ticket card */}
      <motion.div
        initial={{ opacity: 0, rotate: 6, x: -24, y: 18, scale: 0.9 }}
        animate={{
          opacity: 1,
          rotate: 22,
          x: 56 + tiltX * 6,
          y: 14 + tiltY * 6,
          scale: 1,
        }}
        transition={{ type: 'spring', stiffness: 190, damping: 20, delay: 0.14 }}
        className="absolute h-[176px] w-[112px] rounded-[20px] border border-white/85 p-3"
        style={{
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.92) 0%, rgba(242,240,252,0.74) 100%)',
          backdropFilter: 'blur(10px)',
          boxShadow:
            'inset 0 1.5px 0 rgba(255,255,255,0.95), 0 18px 34px -12px rgba(30,41,59,0.16), 0 2px 6px rgba(15,23,42,0.05)',
        }}
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-rose-400 to-orange-500 shadow-[0_4px_10px_rgba(244,63,94,0.28)]">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <circle cx="8" cy="8" r="3.2" fill="white" />
          </svg>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-12 rounded-full bg-slate-300/70" />
          <div className="h-1.5 w-16 rounded-full bg-slate-200/80" />
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
        </div>
      </motion.div>

      {/* Sculpted metallic-cobalt 3D year numeral floating forward */}
      <motion.div
        initial={{ opacity: 0, scale: 0.82, y: 12 }}
        animate={{
          opacity: 1,
          scale: 1,
          x: tiltX * 11,
          y: -6 + tiltY * 9,
        }}
        transition={{ type: 'spring', stiffness: 210, damping: 18, delay: 0.18 }}
        className="relative z-10 float-slow"
      >
        <svg viewBox="0 0 280 96" className="w-[244px] h-[84px] overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="yr-face" x1="0" y1="12" x2="0" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="32%" stopColor="#60A5FA" />
              <stop offset="72%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1E40AF" />
            </linearGradient>
            <linearGradient id="yr-rim" x1="0" y1="0" x2="280" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EFF6FF" />
              <stop offset="50%" stopColor="#BFDBFE" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>
            <filter id="yr-shadow" x="-15%" y="-25%" width="130%" height="170%">
              <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#1E3A8A" floodOpacity="0.34" />
              <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#1E293B" floodOpacity="0.16" />
            </filter>
          </defs>
          {/* Extruded metallic-cobalt back depth */}
          <g filter="url(#yr-shadow)">
            <text
              x="140"
              y="72"
              textAnchor="middle"
              fontFamily="Inter Variable, Inter, -apple-system, sans-serif"
              fontSize="74"
              fontWeight="800"
              letterSpacing="-3"
              fill="#1E3A8A"
              transform="translate(0, 4.5)"
            >
              {yearText}
            </text>
            <text
              x="140"
              y="72"
              textAnchor="middle"
              fontFamily="Inter Variable, Inter, -apple-system, sans-serif"
              fontSize="74"
              fontWeight="800"
              letterSpacing="-3"
              fill="#2563EB"
              transform="translate(0, 2)"
            >
              {yearText}
            </text>
            {/* Front glossy sculpted gradient face */}
            <text
              x="140"
              y="72"
              textAnchor="middle"
              fontFamily="Inter Variable, Inter, -apple-system, sans-serif"
              fontSize="74"
              fontWeight="800"
              letterSpacing="-3"
              fill="url(#yr-face)"
              stroke="url(#yr-rim)"
              strokeWidth="2.4"
              paintOrder="stroke fill"
            >
              {yearText}
            </text>
            {/* Subtle white specular top edge */}
            <text
              x="140"
              y="70.5"
              textAnchor="middle"
              fontFamily="Inter Variable, Inter, -apple-system, sans-serif"
              fontSize="74"
              fontWeight="800"
              letterSpacing="-3"
              fill="none"
              stroke="rgba(255,255,255,0.52)"
              strokeWidth="1"
            >
              {yearText}
            </text>
          </g>
        </svg>
      </motion.div>

      {/* Glossy emerald green 3D checkmark sphere floating in bottom-right */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 20 }}
        animate={{
          opacity: 1,
          scale: 1,
          x: tiltX * 14,
          y: tiltY * 12,
        }}
        transition={{ type: 'spring', stiffness: 250, damping: 16, delay: 0.32 }}
        className="absolute bottom-6 right-5 z-20 float-slow-delayed"
      >
        <EmeraldCheckSphere className="h-[68px] w-[68px]" />
      </motion.div>
    </div>
  );
};
