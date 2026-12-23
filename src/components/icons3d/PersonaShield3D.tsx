import React from 'react';
import type { PersonaId } from '../../types';
import { SparkleStar } from './SparkleBits';

interface PersonaShield3DProps {
  personaId: PersonaId;
  className?: string;
}

const SHIELD_THEMES: Record<
  PersonaId,
  {
    rimStart: string;
    rimEnd: string;
    bodyTop: string;
    bodyMid: string;
    bodyBot: string;
    wingLight: string;
    wingDark: string;
    glow: string;
    sparkle: string;
  }
> = {
  'bug-squasher': {
    rimStart: '#C4B5FD',
    rimEnd: '#60A5FA',
    bodyTop: '#818CF8',
    bodyMid: '#7C3AED',
    bodyBot: '#4338CA',
    wingLight: '#E0E7FF',
    wingDark: '#8B5CF6',
    glow: '#7C3AED',
    sparkle: '#A78BFA',
  },
  'speed-runner': {
    rimStart: '#BAE6FD',
    rimEnd: '#34D399',
    bodyTop: '#38BDF8',
    bodyMid: '#0284C7',
    bodyBot: '#1D4ED8',
    wingLight: '#E0F2FE',
    wingDark: '#06B6D4',
    glow: '#0EA5E9',
    sparkle: '#38BDF8',
  },
  'story-builder': {
    rimStart: '#C7D2FE',
    rimEnd: '#A78BFA',
    bodyTop: '#6366F1',
    bodyMid: '#4F46E5',
    bodyBot: '#3730A3',
    wingLight: '#EEF2FF',
    wingDark: '#818CF8',
    glow: '#6366F1',
    sparkle: '#818CF8',
  },
  'sprint-finisher': {
    rimStart: '#A7F3D0',
    rimEnd: '#60A5FA',
    bodyTop: '#34D399',
    bodyMid: '#0EA5E9',
    bodyBot: '#1D4ED8',
    wingLight: '#DCFCE7',
    wingDark: '#2DD4BF',
    glow: '#10B981',
    sparkle: '#34D399',
  },
  'steady-shipper': {
    rimStart: '#BFDBFE',
    rimEnd: '#CBD5E1',
    bodyTop: '#60A5FA',
    bodyMid: '#2563EB',
    bodyBot: '#334155',
    wingLight: '#EFF6FF',
    wingDark: '#64748B',
    glow: '#3B82F6',
    sparkle: '#60A5FA',
  },
};

/**
 * Glossy sculpted 3D metallic-and-glass winged shield emblem adapting dynamically
 * to the earned persona (Slide 7).
 */
export const PersonaShield3D: React.FC<PersonaShield3DProps> = ({
  personaId,
  className = 'w-60 h-56',
}) => {
  const theme = SHIELD_THEMES[personaId];
  const uid = `ps-${personaId}`;

  return (
    <svg
      viewBox="0 0 260 220"
      className={className}
      fill="none"
      role="img"
      aria-label={`${personaId} emblem`}
    >
      <defs>
        <linearGradient id={`${uid}-rim`} x1="60" y1="24" x2="200" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor={theme.rimStart} />
          <stop offset="100%" stopColor={theme.rimEnd} />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="78" y1="30" x2="184" y2="182" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={theme.bodyTop} />
          <stop offset="52%" stopColor={theme.bodyMid} />
          <stop offset="100%" stopColor={theme.bodyBot} />
        </linearGradient>
        <linearGradient id={`${uid}-wing-l`} x1="20" y1="74" x2="88" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor={theme.wingLight} />
          <stop offset="100%" stopColor={theme.wingDark} />
        </linearGradient>
        <linearGradient id={`${uid}-wing-r`} x1="240" y1="74" x2="172" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor={theme.wingLight} />
          <stop offset="100%" stopColor={theme.wingDark} />
        </linearGradient>
        <linearGradient id={`${uid}-gloss`} x1="130" y1="26" x2="130" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="52%" r="48%">
          <stop offset="0%" stopColor={theme.glow} stopOpacity="0.34" />
          <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" floodColor={theme.glow} floodOpacity="0.36" />
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* Soft luminous floor glow */}
      <ellipse cx="130" cy="186" rx="76" ry="20" fill={`url(#${uid}-aura)`} />
      <circle cx="130" cy="112" r="76" fill={`url(#${uid}-aura)`} opacity="0.55" />

      {/* Glass 4-point sparkles */}
      <SparkleStar x={208} y={50} size={24} color={theme.sparkle} secondary="#FFFFFF" opacity={0.95} />
      <SparkleStar x={60} y={176} size={18} color={theme.sparkle} secondary="#FFFFFF" opacity={0.85} />
      <SparkleStar x={218} y={142} size={12} color={theme.rimStart} secondary="#FFFFFF" opacity={0.75} />

      <g filter={`url(#${uid}-shadow)`}>
        {/* Left sculpted glass wings */}
        <g>
          <path
            d="M84 96 L32 76 C26 74 22 80 27 86 L46 102 L78 110 Z"
            fill={`url(#${uid}-wing-l)`}
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1.5"
          />
          <path
            d="M84 110 L36 100 C31 99 28 105 33 110 L52 122 L82 124 Z"
            fill={`url(#${uid}-wing-l)`}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.4"
            opacity="0.94"
          />
          <path
            d="M86 124 L48 122 C43 122 41 128 46 132 L64 140 L90 138 Z"
            fill={`url(#${uid}-wing-l)`}
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="1.3"
            opacity="0.88"
          />
        </g>

        {/* Right sculpted glass wings */}
        <g>
          <path
            d="M176 96 L228 76 C234 74 238 80 233 86 L214 102 L182 110 Z"
            fill={`url(#${uid}-wing-r)`}
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1.5"
          />
          <path
            d="M176 110 L224 100 C229 99 232 105 227 110 L208 122 L178 124 Z"
            fill={`url(#${uid}-wing-r)`}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.4"
            opacity="0.94"
          />
          <path
            d="M174 124 L212 122 C217 122 219 128 214 132 L196 140 L170 138 Z"
            fill={`url(#${uid}-wing-r)`}
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="1.3"
            opacity="0.88"
          />
        </g>

        {/* Outer metallic chamfered shield frame */}
        <path
          d="M130 24 L188 46 C192 48 195 52 195 57 V104 C195 147 167 177 134 192 C131 193 129 193 126 192 C93 177 65 147 65 104 V57 C65 52 68 48 72 46 L130 24 Z"
          fill={`url(#${uid}-rim)`}
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="2"
        />

        {/* Inner glossy translucent shield body */}
        <path
          d="M130 35 L178 53 C181 54 184 57 184 61 V104 C184 140 160 166 130 180 C100 166 76 140 76 104 V61 C76 57 79 54 82 53 L130 35 Z"
          fill={`url(#${uid}-body)`}
          stroke="rgba(255,255,255,0.52)"
          strokeWidth="1.6"
        />

        {/* Top glass specular reflection */}
        <path
          d="M130 37 L176 55 C179 56 181 58 181 62 V88 C160 98 100 98 79 88 V62 C79 58 81 56 84 55 L130 37 Z"
          fill={`url(#${uid}-gloss)`}
        />

        {/* Center raised glossy persona emblem */}
        <g transform="translate(130, 108)">
          {personaId === 'bug-squasher' && (
            <g stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              {/* Legs */}
              <path d="M-18 -8 L-31 -15 M-20 4 L-34 5 M-17 16 L-29 24" />
              <path d="M18 -8 L31 -15 M20 4 L34 5 M17 16 L29 24" />
              {/* Antennae */}
              <path d="M-7 -24 L-14 -34 M7 -24 L14 -34" />
              {/* Bug head & glossy shell */}
              <circle cx="0" cy="-21" r="10" fill="rgba(255,255,255,0.92)" />
              <ellipse cx="0" cy="4" rx="19" ry="23" fill="rgba(255,255,255,0.94)" />
              <line x1="0" y1="-16" x2="0" y2="25" stroke={theme.bodyMid} strokeWidth="3" />
            </g>
          )}

          {personaId === 'speed-runner' && (
            <path
              d="M6 -34 L-22 4 H-2 L-8 34 L22 -6 H2 L6 -34 Z"
              fill="#FFFFFF"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          )}

          {personaId === 'story-builder' && (
            <g fill="rgba(255,255,255,0.94)" stroke="#FFFFFF" strokeWidth="2">
              <path d="M-20 -26 H20 C23 -26 26 -23 26 -20 V26 L0 11 L-26 26 V-20 C-26 -23 -23 -26 -20 -26 Z" />
              <path
                d="M-11 -9 H11 M-11 1 H5"
                stroke={theme.bodyMid}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {personaId === 'sprint-finisher' && (
            <g stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
              {/* Trophy cup */}
              <path
                d="M-18 -24 H18 V-4 C18 8 10 15 0 15 C-10 15 -18 8 -18 -4 Z"
                fill="rgba(255,255,255,0.95)"
              />
              <path d="M-18 -17 H-27 C-27 -6 -24 0 -17 0" fill="none" />
              <path d="M18 -17 H27 C27 -6 24 0 17 0" fill="none" />
              <line x1="0" y1="15" x2="0" y2="27" />
              <line x1="-13" y1="27" x2="13" y2="27" strokeWidth="4.5" />
            </g>
          )}

          {personaId === 'steady-shipper' && (
            <g stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="0" cy="0" r="26" fill="rgba(255,255,255,0.16)" strokeWidth="3.5" />
              <path
                d="M14 -14 L5 5 L-14 14 L-5 -5 Z"
                fill="#FFFFFF"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle cx="0" cy="0" r="3.5" fill={theme.bodyMid} stroke="none" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
