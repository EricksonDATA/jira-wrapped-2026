import React from 'react';
import { motion } from 'framer-motion';

interface LightningRing3DProps {
  value: string;
  label: string;
  /** Progress 0..1 controlling how full the glowing arc is */
  progress?: number;
  animate?: boolean;
}

/**
 * Tactile glossy 3D emerald-to-cobalt circular glass ring gauge with a
 * glowing translucent lightning bolt charm resting on the top-right rim (Slide 5).
 */
export const LightningRing3D: React.FC<LightningRing3DProps> = ({
  value,
  label,
  progress = 0.78,
  animate = true,
}) => {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const r = 84;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * r;
  const clampedProgress = Math.max(0.18, Math.min(0.96, progress));
  const dashOffset = circumference * (1 - clampedProgress);

  return (
    <div className="relative flex items-center justify-center w-[240px] h-[240px] mx-auto select-none">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-full overflow-visible"
        role="img"
        aria-label={`${label}: ${value}`}
      >
        <defs>
          <linearGradient id="lr-grad-main" x1="40" y1="200" x2="200" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="32%" stopColor="#2DD4BF" />
            <stop offset="68%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="lr-grad-track" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#F8FAFC" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="lr-bolt" x1="168" y1="32" x2="206" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="45%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <filter id="lr-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#3B82F6" floodOpacity="0.28" />
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#10B981" floodOpacity="0.2" />
          </filter>
          <filter id="lr-bolt-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#2563EB" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* Soft ambient ring aura */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="url(#lr-grad-main)"
          strokeWidth={strokeWidth + 8}
          opacity="0.14"
        />

        {/* Frosted glass track ring */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="url(#lr-grad-track)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={strokeWidth - 4}
          opacity="0.55"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r + strokeWidth / 2 - 1}
          fill="none"
          stroke="rgba(15,23,42,0.06)"
          strokeWidth="1"
        />

        {/* Subtle emerald-to-cobalt glowing progress arc */}
        <g transform={`rotate(-118 ${cx} ${cy})`} filter="url(#lr-glow)">
          <motion.circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="url(#lr-grad-main)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={animate ? { strokeDashoffset: circumference } : { strokeDashoffset: dashOffset }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
          />
          {/* Glossy tubular glass highlight riding inside the arc */}
          <motion.circle
            cx={cx}
            cy={cy}
            r={r - 3.2}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            opacity="0.58"
            initial={animate ? { strokeDashoffset: circumference } : { strokeDashoffset: dashOffset }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
          />
        </g>

        {/* Sculpted translucent lightning bolt charm resting on top-right rim */}
        <motion.g
          filter="url(#lr-bolt-shadow)"
          initial={animate ? { scale: 0.6, opacity: 0, rotate: -12 } : { scale: 1, opacity: 1, rotate: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.5 }}
          style={{ transformOrigin: '185px 62px' }}
        >
          <path
            d="M192 26 L162 67 H182 L173 98 L210 53 H189 L192 26 Z"
            fill="url(#lr-bolt)"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M188 35 L169 62 H182"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          />
        </motion.g>
      </svg>

      {/* Crisp centered stat */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <span className="text-[48px] font-bold leading-none tracking-[-0.04em] text-slate-800 tabular-nums">
          {value}
        </span>
        <span className="mt-2 text-[14px] font-medium tracking-[-0.01em] text-slate-500">
          {label}
        </span>
      </div>
    </div>
  );
};
