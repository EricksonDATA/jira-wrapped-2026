import React from 'react';
import { ConfettiRibbon, SparkleStar } from './SparkleBits';

interface EmeraldCheck3DProps {
  className?: string;
}

/**
 * Tactile glossy translucent 3D emerald glass checkmark with lime/mint refraction
 * and delicate glass confetti ribbons & sparkles (Slide 2).
 */
export const EmeraldCheck3D: React.FC<EmeraldCheck3DProps> = ({ className = 'w-60 h-44' }) => {
  return (
    <svg
      viewBox="0 0 260 190"
      className={className}
      fill="none"
      role="img"
      aria-label="Glossy emerald checkmark"
    >
      <defs>
        <linearGradient id="ec-base" x1="66" y1="112" x2="188" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="48%" stopColor="#34D399" />
          <stop offset="82%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#D9F99D" />
        </linearGradient>
        <linearGradient id="ec-edge" x1="70" y1="94" x2="185" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#84CC16" />
        </linearGradient>
        <linearGradient id="ec-gloss" x1="130" y1="45" x2="120" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
        </linearGradient>
        <radialGradient id="ec-shadow-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <filter id="ec-drop" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#10B981" floodOpacity="0.32" />
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.1" />
        </filter>
      </defs>

      {/* Soft floor glow */}
      <ellipse cx="130" cy="154" rx="70" ry="18" fill="url(#ec-shadow-glow)" />

      {/* Glass confetti ribbons and 4-point sparkles */}
      <ConfettiRibbon x={82} y={40} width={22} height={10} rotate={52} color="#A78BFA" highlight="#EDE9FE" />
      <ConfettiRibbon x={40} y={96} width={24} height={9} rotate={24} color="#FB7185" highlight="#FFE4E6" />
      <ConfettiRibbon x={156} y={32} width={16} height={7} rotate={-36} color="#FDBA74" highlight="#FFEDD5" />
      <ConfettiRibbon x={212} y={76} width={18} height={8} rotate={-28} color="#34D399" highlight="#D1FAE5" />
      <ConfettiRibbon x={198} y={120} width={18} height={7} rotate={18} color="#A78BFA" highlight="#EDE9FE" />
      <ConfettiRibbon x={56} y={142} width={18} height={7} rotate={-16} color="#60A5FA" highlight="#DBEAFE" />

      <SparkleStar x={52} y={66} size={20} color="#EAB308" secondary="#FEF9C3" />
      <SparkleStar x={208} y={144} size={26} color="#FACC15" secondary="#FFFFFF" />
      <SparkleStar x={182} y={162} size={11} color="#94A3B8" secondary="#FFFFFF" opacity={0.6} />
      <SparkleStar x={38} y={48} size={10} color="#FB7185" secondary="#FFFFFF" opacity={0.75} />
      <circle cx="118" cy="30" r="3" fill="#34D399" opacity="0.65" />
      <circle cx="222" cy="100" r="2.5" fill="#F59E0B" opacity="0.65" />

      {/* Main 3D glass checkmark body */}
      <g filter="url(#ec-drop)">
        {/* Back thick glass rim */}
        <path
          d="M78 106 L112 140 C116 144 123 144 127 139 L188 64 C193 58 192 49 185 45 C179 41 171 42 166 48 L119 107 L99 87 C93 81 83 81 77 87 C72 92 72 100 78 106 Z"
          fill="url(#ec-edge)"
          transform="translate(0, 5)"
          opacity="0.7"
        />
        {/* Translucent outer shell */}
        <path
          d="M78 106 L112 140 C116 144 123 144 127 139 L188 64 C193 58 192 49 185 45 C179 41 171 42 166 48 L119 107 L99 87 C93 81 83 81 77 87 C72 92 72 100 78 106 Z"
          fill="url(#ec-base)"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="2"
        />
        {/* Inner refracted core */}
        <path
          d="M84 103 L114 133 C117 136 121 136 124 132 L182 60 C185 56 184 51 180 49 C177 47 173 48 170 51 L119 114 L95 90 C91 86 86 86 83 90 C80 93 80 99 84 103 Z"
          fill="url(#ec-gloss)"
          opacity="0.58"
        />
        {/* Crisp top specular streak */}
        <path
          d="M83 94 C87 89 93 89 97 93 L116 112"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d="M126 105 L173 48 C176 45 180 45 182 47"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.86"
        />
      </g>
    </svg>
  );
};

/**
 * Compact glossy emerald 3D checkmark sphere (Slide 1 corner emblem).
 */
export const EmeraldCheckSphere: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => {
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ecs-body" cx="35%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="32%" stopColor="#34D399" />
          <stop offset="76%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </radialGradient>
        <radialGradient id="ecs-spec" cx="36%" cy="24%" r="36%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <filter id="ecs-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#10B981" floodOpacity="0.4" />
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.14" />
        </filter>
      </defs>
      <g filter="url(#ecs-shadow)">
        <circle cx="40" cy="38" r="28" fill="url(#ecs-body)" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" />
        <ellipse cx="33" cy="24" rx="14" ry="8" fill="url(#ecs-spec)" transform="rotate(-18 33 24)" />
        <path
          d="M27 38.5L36 47.5L54 29.5"
          stroke="#FFFFFF"
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};
