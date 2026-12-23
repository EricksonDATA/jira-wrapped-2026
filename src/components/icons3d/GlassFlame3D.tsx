import React from 'react';
import { SparkleStar } from './SparkleBits';

interface GlassFlame3DProps {
  className?: string;
}

/**
 * Tactile sculpted coral-orange & warm amber translucent glass flame (Slide 6).
 */
export const GlassFlame3D: React.FC<GlassFlame3DProps> = ({ className = 'w-44 h-44' }) => {
  return (
    <svg
      viewBox="0 0 180 180"
      className={className}
      fill="none"
      role="img"
      aria-label="Glowing glass flame"
    >
      <defs>
        <linearGradient id="fl-outer" x1="90" y1="18" x2="90" y2="158" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="35%" stopColor="#F97316" />
          <stop offset="78%" stopColor="#FDBA74" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id="fl-mid" x1="72" y1="54" x2="108" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="30%" stopColor="#FED7AA" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FB923C" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id="fl-core" cx="50%" cy="68%" r="48%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FDBA74" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fl-glow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#F97316" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
        </radialGradient>
        <filter id="fl-drop" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#F97316" floodOpacity="0.3" />
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#9A3412" floodOpacity="0.12" />
        </filter>
      </defs>

      <ellipse cx="90" cy="148" rx="48" ry="14" fill="url(#fl-glow)" />

      {/* Delicate glass sparkles */}
      <SparkleStar x={46} y={70} size={13} color="#FDBA74" secondary="#FFFFFF" opacity={0.85} />
      <SparkleStar x={136} y={50} size={22} color="#FB923C" secondary="#FEF3C7" opacity={0.92} />
      <circle cx="38" cy="108" r="4" fill="#FDE68A" stroke="#F97316" strokeWidth="1" opacity="0.72" />
      <circle cx="144" cy="106" r="3" fill="#FDA4AF" opacity="0.65" />

      <g filter="url(#fl-drop)">
        {/* Outer translucent sculpted shell */}
        <path
          d="M84 22 C88 46 68 58 60 80 C55 72 55 62 56 54 C42 71 38 92 43 114 C49 138 69 152 91 152 C117 152 138 132 138 104 C138 78 122 61 109 49 C98 39 91 30 84 22 Z"
          fill="url(#fl-outer)"
          stroke="rgba(255,255,255,0.72)"
          strokeWidth="2.2"
        />
        {/* Inner glass ribbon */}
        <path
          d="M91 58 C88 76 74 87 72 106 C67 100 66 92 67 86 C58 98 58 118 69 131 C76 140 85 144 95 144 C112 144 123 130 123 113 C123 93 108 82 99 71 C95 66 92 62 91 58 Z"
          fill="url(#fl-mid)"
          opacity="0.82"
        />
        {/* Warm luminous core */}
        <path
          d="M92 94 C87 104 79 111 79 124 C79 136 86 144 94 144 C105 144 112 136 112 124 C112 111 101 103 92 94 Z"
          fill="url(#fl-core)"
        />
        {/* Left glossy glass specular highlight */}
        <path
          d="M52 110 C49 95 52 80 58 70"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M84 35 C83 45 77 54 71 62"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.78"
        />
        <path
          d="M126 94 C130 105 129 118 122 128"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.5"
        />
      </g>
    </svg>
  );
};
