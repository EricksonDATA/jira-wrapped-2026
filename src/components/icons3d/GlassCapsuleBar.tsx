import React from 'react';
import { motion } from 'framer-motion';

export type CapsuleTone = 'blue' | 'violet' | 'coral' | 'mint' | 'peak';

const TONE_STYLES: Record<
  CapsuleTone,
  {
    bg: string;
    border: string;
    shadow: string;
  }
> = {
  blue: {
    bg: 'linear-gradient(180deg, rgba(186, 230, 253, 0.92) 0%, rgba(125, 195, 252, 0.85) 55%, rgba(96, 165, 250, 0.82) 100%)',
    border: 'rgba(255, 255, 255, 0.78)',
    shadow: '0 6px 14px -6px rgba(59, 130, 246, 0.35), inset 0 2px 3px rgba(255,255,255,0.85)',
  },
  violet: {
    bg: 'linear-gradient(180deg, rgba(233, 213, 255, 0.92) 0%, rgba(196, 181, 253, 0.85) 55%, rgba(167, 139, 250, 0.82) 100%)',
    border: 'rgba(255, 255, 255, 0.78)',
    shadow: '0 6px 14px -6px rgba(139, 92, 246, 0.32), inset 0 2px 3px rgba(255,255,255,0.85)',
  },
  coral: {
    bg: 'linear-gradient(180deg, rgba(254, 215, 170, 0.92) 0%, rgba(253, 164, 175, 0.86) 55%, rgba(251, 146, 120, 0.84) 100%)',
    border: 'rgba(255, 255, 255, 0.78)',
    shadow: '0 6px 14px -6px rgba(249, 115, 82, 0.34), inset 0 2px 3px rgba(255,255,255,0.85)',
  },
  mint: {
    bg: 'linear-gradient(180deg, rgba(209, 250, 229, 0.94) 0%, rgba(134, 239, 172, 0.85) 55%, rgba(52, 211, 153, 0.82) 100%)',
    border: 'rgba(255, 255, 255, 0.78)',
    shadow: '0 6px 14px -6px rgba(16, 185, 129, 0.32), inset 0 2px 3px rgba(255,255,255,0.85)',
  },
  peak: {
    bg: 'linear-gradient(180deg, #93C5FD 0%, #3B82F6 36%, #2563EB 74%, #1D4ED8 100%)',
    border: 'rgba(255, 255, 255, 0.72)',
    shadow:
      '0 0 22px rgba(59, 130, 246, 0.45), 0 10px 22px -6px rgba(37, 99, 235, 0.52), inset 0 2px 4px rgba(255,255,255,0.75)',
  },
};

interface GlassCapsuleBarProps {
  heightPct: number;
  tone: CapsuleTone;
  label: string;
  active?: boolean;
  delay?: number;
  widthClass?: string;
  minPx?: number;
  maxHeightPx?: number;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
}

/**
 * Tactile 3D glossy translucent vertical capsule bar (Slide 4 & Slide 6).
 */
export const GlassCapsuleBar: React.FC<GlassCapsuleBarProps> = ({
  heightPct,
  tone,
  label,
  active = false,
  delay = 0,
  widthClass = 'w-3.5',
  minPx = 14,
  maxHeightPx = 158,
  onMouseEnter,
  onMouseLeave,
  onClick,
}) => {
  const style = TONE_STYLES[tone];
  const targetPx = Math.max(minPx, Math.round((heightPct / 100) * maxHeightPx));

  return (
    <button
      type="button"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="group relative flex flex-col items-center justify-end focus:outline-none cursor-pointer"
      style={{ height: `${maxHeightPx + 26}px` }}
      aria-label={label}
    >
      <motion.div
        initial={{ height: minPx, opacity: 0.4 }}
        animate={{
          height: targetPx,
          opacity: 1,
          scale: active ? 1.09 : 1,
        }}
        transition={{
          height: { type: 'spring', stiffness: 180, damping: 18, delay },
          opacity: { duration: 0.25, delay },
          scale: { type: 'spring', stiffness: 320, damping: 22 },
        }}
        className={`relative rounded-full ${widthClass} overflow-hidden`}
        style={{
          background: style.bg,
          border: `1px solid ${style.border}`,
          boxShadow: style.shadow,
        }}
      >
        {/* Inner left vertical glass highlight streak */}
        <span
          className="pointer-events-none absolute top-[5px] bottom-[5px] left-[2px] w-[3px] rounded-full bg-white/65"
          style={{ filter: 'blur(0.4px)' }}
        />
        {/* Soft glossy top cap */}
        <span className="pointer-events-none absolute top-[2px] left-[2px] right-[2px] h-[7px] rounded-full bg-white/60" />
      </motion.div>

      <span
        className={`mt-2 text-[11px] font-medium transition-colors ${
          tone === 'peak' || active ? 'text-slate-900 font-semibold' : 'text-slate-500'
        }`}
      >
        {label}
      </span>
    </button>
  );
};
